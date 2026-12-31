import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { GRID, laneColours, scenes as specs, screens, type Scene } from "./scenes";

const { cols, rows } = GRID;
const N = cols * rows;
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (v: number) => v * v * (3 - 2 * v);
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
// Small seeded generator, so the layout is the same on every visit.
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Loads every product screen into one texture array, so any tile can show any screen. */
async function loadScreens(width: number, height: number, signal: AbortSignal) {
  const data = new Uint8Array(width * height * 4 * screens.length);
  const pad = new OffscreenCanvas(width, height);
  const ctx = pad.getContext("2d", { willReadFrequently: true })!;
  await Promise.all(
    screens.map(async (name, layer) => {
      const res = await fetch(`/world/${name}.webp`, { signal });
      if (!res.ok) throw new Error(`Missing screen ${name}`);
      const bmp = await createImageBitmap(await res.blob());
      ctx.drawImage(bmp, 0, 0, width, height);
      bmp.close();
      data.set(ctx.getImageData(0, 0, width, height).data, layer * width * height * 4);
    }),
  );
  const tex = new T.DataArrayTexture(data, width, height, screens.length);
  tex.colorSpace = T.SRGBColorSpace;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** A softbox studio, used only for reflections. */
function studio(renderer: T.WebGLRenderer) {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: new T.Color(0.55, 0.57, 0.6), side: T.BackSide })));
  const panel = (w: number, h: number, x: number, y: number, z: number, i: number) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  panel(9, 4, -1, 5.8, 1, 7);
  panel(1.6, 8, -8.5, 1, 3, 9);
  panel(1.2, 8, 8.8, 2, 1, 7);
  panel(7, 0.8, 0, -1, 9, 3);
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(s, 0.03).texture;
  pmrem.dispose();
  s.traverse((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose();
      (o.material as T.Material).dispose();
    }
  });
  return env;
}

const finish = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, bend: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  // Lens character: slight colour fringing that grows with scroll speed, soft corners, fine grain.
  fragmentShader: `
    precision highp float;
    uniform sampler2D tDiffuse; uniform float time, bend; varying vec2 vUv;
    float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){
      vec2 c = vUv - .5; float r = dot(c, c);
      vec2 d = c * r * (.006 + bend * .05);
      vec3 col = vec3(texture2D(tDiffuse, vUv + d).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - d).b);
      col *= 1. - r * .28;
      col += (hash(gl_FragCoord.xy + fract(time) * 91.) - .5) * .022;
      gl_FragColor = vec4(col, 1.);
    }`,
};

type Stage = Scene & { el: HTMLElement; top: number; a: T.Color; b: T.Color; rim: T.Color };
export type World = { setShares(shares: number[]): void; dispose(): void };

export async function createWorld(
  canvas: HTMLCanvasElement,
  sections: HTMLElement[],
  opts: { labels: HTMLElement[]; cover: HTMLElement | null; onReady(): void; onLost(): void },
): Promise<World> {
  const abort = new AbortController();
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const texture = await loadScreens(small ? 1152 : 1536, small ? 672 : 896, abort.signal).catch((e) => {
    renderer.dispose();
    throw e;
  });
  const scene = new T.Scene();
  const env = studio(renderer);
  scene.environment = env;
  const camera = new T.PerspectiveCamera(35, 1, 0.1, 80);

  // Backdrop: two colours with slow pools of light, so even empty space is never still.
  const back = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() }, t: { value: 0 }, asp: { value: 1 } },
      vertexShader: `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 1., 1.); }`,
      fragmentShader: `
        precision highp float; uniform vec3 a, b; uniform float t, asp; varying vec2 v;
        void main(){
          vec2 p = vec2((v.x - .5) * asp, v.y - .5);
          p += .12 * vec2(sin(p.y * 4. + t * .5), cos(p.x * 3. - t * .4));
          float k = smoothstep(-.75, .75, p.y + .3 * sin(p.x * 1.7 + t * .23));
          float g = exp(-3.2 * dot(p - vec2(.5 * sin(t * .21), .18 + .2 * cos(t * .17)), p - vec2(.5 * sin(t * .21), .18 + .2 * cos(t * .17))));
          vec3 c = mix(b, a, clamp(k * .75 + g * .5, 0., 1.));
          gl_FragColor = vec4(c, 1.);
        }`,
    }),
  );
  back.frustumCulled = false;
  back.renderOrder = -1;
  scene.add(back);

  // Tiles
  const geometry = new RoundedBoxGeometry(1, 1, 0.34, 1, 0.04);
  const cellA = new Float32Array(N * 2), layerA = new Float32Array(N * 2), tintA = new Float32Array(N * 4);
  const cellB = new T.InstancedBufferAttribute(cellA, 2);
  const layerB = new T.InstancedBufferAttribute(layerA, 2).setUsage(T.DynamicDrawUsage);
  const tintB = new T.InstancedBufferAttribute(tintA, 4).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute("aCell", cellB);
  geometry.setAttribute("aLayer", layerB);
  geometry.setAttribute("aTint", tintB);
  const uniforms = { screens: { value: texture }, rim: { value: new T.Color() }, glow: { value: 0.74 } };
  const material = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.2, envMapIntensity: 0.3 });
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        attribute vec2 aCell; attribute vec2 aLayer; attribute vec4 aTint;
        varying vec3 vPos; varying float vSide; varying vec2 vCell; varying vec2 vLayer; varying vec4 vTint;`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        vPos = position; vSide = normal.z; vCell = aCell; vLayer = aLayer; vTint = aTint;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        uniform sampler2DArray screens; uniform vec3 rim; uniform float glow;
        varying vec3 vPos; varying float vSide; varying vec2 vCell; varying vec2 vLayer; varying vec4 vTint;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float side = vSide > 0. ? 1. : -1.;
        vec2 cell = (vCell + vec2(.5 + vPos.x * side, .5 + vPos.y)) / vec2(${cols}., ${rows}.);
        float layer = floor((side > 0. ? vLayer.x : vLayer.y) + .5);
        vec3 shown = texture(screens, vec3(cell.x, 1. - cell.y, layer)).rgb;
        float face = smoothstep(.35, .8, abs(vSide));
        vec3 body = mix(rim, vTint.rgb, vTint.a);
        shown = mix(shown, vTint.rgb, vTint.a);
        diffuseColor.rgb = mix(body, shown * mix(.1, .85, vTint.a), face);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += shown * face * glow * (1. - vTint.a * .85);`);
  };
  const tiles = new T.InstancedMesh(geometry, material, N);
  tiles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  tiles.castShadow = tiles.receiveShadow = true;
  tiles.frustumCulled = false;
  scene.add(tiles);

  const catcher = new T.Mesh(new T.PlaneGeometry(40, 30), new T.ShadowMaterial({ opacity: 0.26 }));
  catcher.position.z = -2.1;
  catcher.receiveShadow = true;
  scene.add(catcher);

  const key = new T.DirectionalLight(0xfff4e6, 1.7);
  key.position.set(-4.5, 6.5, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 5.5, bottom: -5.5, near: 1, far: 26 });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key, key.target);

  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: small ? 2 : 4 });
  const composer = new EffectComposer(renderer, target);
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.16, 0.45, 1.25);
  const last = new ShaderPass(finish);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  composer.addPass(last);

  // Per-tile constants and state
  const rnd = random(7);
  const r1 = new Float32Array(N), r2 = new Float32Array(N), r3 = new Float32Array(N), r4 = new Float32Array(N);
  const axis = new Float32Array(N * 3), pos = new Float32Array(N * 3), off = new Float32Array(N * 3), vel = new Float32Array(N * 3);
  const ang = new Float32Array(N), angGoal = new Float32Array(N), laneAt = new Float32Array(N), wait = new Float32Array(N), wanted = new Int16Array(N);
  const lanes = laneColours.map((c) => new T.Color(c));
  const v = new T.Vector3();
  for (let i = 0; i < N; i++) {
    const c = i % cols, r = (i / cols) | 0;
    cellA[i * 2] = c;
    cellA[i * 2 + 1] = r;
    r1[i] = rnd(); r2[i] = rnd(); r3[i] = rnd(); r4[i] = rnd();
    v.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize().toArray(axis, i * 3);
    wait[i] = 0.62 * (0.7 * (c / cols) + 0.3 * (1 - r / rows)) + 0.38 * r3[i];
    laneAt[i] = 2;
  }

  const stages: Stage[] = sections.map((el) => {
    const s = specs[el.dataset.world!];
    return { ...s, el, top: 0, a: new T.Color(s.bg[0]), b: new T.Color(s.bg[1]), rim: new T.Color(s.edge) };
  });
  /** Which screen a tile should show in a given scene. */
  const screenFor = (s: Stage, i: number, turn: number) => {
    if (s.form === "wall") return s.layers[turn % s.layers.length];
    const c = i % cols, r = (i / cols) | 0;
    const along = s.form === "stream" ? (((r < rows / 2 ? c : c + cols) / 12) | 0) : ((c / 12) | 0) + ((r / 7) | 0) * 3;
    return s.layers[along % s.layers.length];
  };
  for (let i = 0; i < N; i++) {
    wanted[i] = layerA[i * 2] = layerA[i * 2 + 1] = screenFor(stages[0], i, 0);
  }

  let vw = 1, vh = 1, wide = true, W = 0, H = 0, coverTop = Infinity, coverEnd = Infinity;
  // Safari is slower at full Retina resolution, and changing it mid-scroll causes a hitch, so it starts lower.
  const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  let cap = Math.min(window.devicePixelRatio || 1, safari ? 1.5 : small ? 1.75 : 2);
  const size = () => {
    W = window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    camera.aspect = W / H;
    camera.position.set(0, 0, 10);
    camera.updateProjectionMatrix();
    vh = 2 * 10 * Math.tan((camera.fov * Math.PI) / 360);
    vw = vh * camera.aspect;
    wide = camera.aspect > 1.05;
    renderer.setPixelRatio(cap);
    renderer.setSize(W, H, false);
    composer.setPixelRatio(cap);
    composer.setSize(W, H);
    bloom.setSize((W * cap) / 2, (H * cap) / 2);
    (back.material as T.ShaderMaterial).uniforms.asp.value = camera.aspect;
    measure();
  };
  const measure = () => {
    const y = window.scrollY;
    for (const s of stages) s.top = s.el.getBoundingClientRect().top + y;
    if (opts.cover) {
      const r = opts.cover.getBoundingClientRect();
      coverTop = r.top + y;
      coverEnd = r.bottom + y;
    }
  };

  // --- Formations. Each writes a position, rotation and size for tile i. ---
  const P = [new T.Vector3(), new T.Vector3()], Q = [new T.Quaternion(), new T.Quaternion()], SZ = [0, 0];
  const group = [0, 1].map(() => ({ p: new T.Vector3(), q: new T.Quaternion(), cell: 0.1 }));
  const e = new T.Euler(), q = new T.Quaternion(), q2 = new T.Quaternion(), m = new T.Matrix4();
  const tan = new T.Vector3(), band = new T.Vector3(), nor = new T.Vector3(), s3 = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  let shares = [0.25, 0.25, 0.25, 0.25];

  const prepare = (g: (typeof group)[0], s: Stage, t: number, lean: number) => {
    if (s.form !== "wall") return;
    const ratio = s.portrait ? rows / cols : cols / rows;
    let w: number, x: number, y: number;
    if (wide) {
      const h = Math.min(vh * (s.portrait ? 0.8 : 0.66), (vw * 0.53) / ratio);
      w = h * ratio;
      x = s.side * (s.portrait ? vw * 0.17 : vw / 2 - w * 0.5 - vw * 0.065);
      y = 0;
    } else {
      const h = Math.min(vh * (s.portrait ? 0.5 : 0.4), (vw * (s.portrait ? 0.8 : 1.02)) / ratio);
      w = h * ratio;
      x = 0;
      y = -vh * 0.21;
    }
    g.cell = (s.portrait ? w / rows : w / cols);
    g.p.set(x + Math.sin(t * 0.5) * 0.05, y + Math.sin(t * 0.7) * 0.07, wide ? 0.2 : 0);
    e.set(0.05 + Math.sin(t * 0.43) * 0.05 - lean * 0.12, -s.side * (wide ? 0.34 : 0.18) + Math.sin(t * 0.36) * 0.09 + lean * 0.22 * s.side, (s.portrait ? Math.PI / 2 : 0) + s.side * 0.025, "YXZ");
    g.q.setFromEuler(e);
  };

  const flow = (i: number, t: number) => (i * 0.618034 + t * 0.07) % 1;
  const place = (k: number, s: Stage, i: number, t: number) => {
    const p = P[k], o = Q[k], c = i % cols, r = (i / cols) | 0;
    if (s.form === "wall") {
      const g = group[k], x = (c - cols / 2 + 0.5) * g.cell, y = (r - rows / 2 + 0.5) * g.cell;
      // A slow swell, plus one crest that crosses the wall every few seconds.
      const crest = ((t * 0.32) % 1) * 2.2 - 0.6, d = c / cols * 0.75 + (r / rows) * 0.25 - crest;
      const lift = Math.sin(c * 0.22 + t * 1.3) * Math.cos(r * 0.27 - t * 0.9) * 0.035 + Math.exp(-d * d * 90) * 0.2;
      p.set(x, y, lift).applyQuaternion(g.q).add(g.p);
      o.copy(g.q);
      SZ[k] = g.cell;
      return;
    }
    if (s.form === "stream") {
      // Two rows of 48 joined into one loop of 96, so the ribbon shows readable strips of real screens.
      const half = rows / 2, col = r < half ? c : c + cols, row = (r % half) - half / 2 + 0.5;
      const loop = (a: number, out: T.Vector3) => {
        const R = wide ? vw * 0.47 : vw * 0.78;
        return out.set(
          (wide ? vw * 0.12 : 0) + Math.cos(a) * R,
          (wide ? -vh * 0.25 : -vh * 0.31) + Math.sin(a) * vh * (wide ? 0.17 : 0.08) + Math.sin(a * 2 + t * 0.25) * vh * 0.06,
          -2.4 - Math.sin(a) * (wide ? 3 : 2),
        );
      };
      const a = (col / 96) * TAU + t * 0.085;
      loop(a, p);
      loop(a + 0.02, tan).sub(p).normalize();
      const twist = Math.sin(a + t * 0.2) * 0.9 + 0.25;
      nor.crossVectors(tan, up).normalize();
      band.crossVectors(nor, tan).normalize().applyAxisAngle(tan, twist);
      nor.crossVectors(tan, band).normalize();
      if (nor.z < 0) { nor.negate(); tan.negate(); }
      const cell = (wide ? vw * 0.47 : vw * 0.78) * 0.05;
      const loose = r4[i] > 0.93 ? (r4[i] - 0.93) * 14 : 0;
      const wave = Math.sin(col * 0.32 - t * 1.6) * 0.09;
      p.addScaledVector(band, row * cell * 1.04 * (1 + loose * 0.8)).addScaledVector(nor, wave + loose * (1.3 + Math.sin(t * 0.6 + r1[i] * 9) * 0.5));
      if (loose) p.y = Math.min(p.y, wide ? vh * 0.1 : -vh * 0.06); // keep the text above clear
      m.makeBasis(tan, band, nor);
      o.setFromRotationMatrix(m);
      if (loose) o.multiply(q2.setFromAxisAngle(s3.fromArray(axis, i * 3), t * (0.4 + r2[i]) * 1.2));
      SZ[k] = cell * (loose ? 0.95 : 0.97);
      return;
    }
    if (s.form === "lanes") {
      const f = flow(i, t);
      const cx = wide ? vw * 0.23 : 0, span = wide ? vw * 0.115 : vw * 0.225;
      const topY = vh * (wide ? 0.62 : 0.12), gate = vh * (wide ? 0.2 : -0.12), low = -vh * (wide ? 0.36 : 0.4);
      const lx = cx + (laneAt[i] - 1.5) * span, slot = ((i % 5) - 2) * span * 0.155, deep = (((i / 5) | 0) % 3) * -0.24;
      const cell = r4[i] > 0.42 ? 0 : span * 0.135;
      if (f < 0.34) {
        const u = f / 0.34, w = Math.pow(1 - u, 1.4);
        p.set(cx + (r2[i] - 0.5) * vw * 0.62 * w + Math.sin(u * 7 + r3[i] * 9) * 0.25 * w, mix(topY, gate, u) + Math.sin(t + r4[i] * 9) * 0.1 * w, (r4[i] - 0.5) * 3 * w);
      } else if (f < 0.56) {
        const u = smooth((f - 0.34) / 0.22);
        p.set(mix(cx, lx + slot, u), mix(gate, gate - vh * 0.14, (f - 0.34) / 0.22), Math.sin(u * Math.PI) * 0.7 + deep * u);
      } else {
        const u = (f - 0.56) / 0.44;
        p.set(lx + slot, mix(gate - vh * 0.14, low, u), deep + Math.sin(u * 9 + r2[i] * 6) * 0.03);
      }
      const spin = f < 0.5 ? 1 - smooth(f / 0.5) : 0;
      o.setFromAxisAngle(s3.fromArray(axis, i * 3), spin * (3 + r2[i] * 5));
      SZ[k] = cell * smooth(clamp(f * 9)) * smooth(clamp((1 - f) * 14));
      return;
    }
    // sea
    const gap = Math.max(0.42, (vw * 1.5) / cols), x = (c - cols / 2 + 0.5) * gap, z = 3.4 - r * gap * 1.02;
    const h = Math.sin(x * 0.9 + t * 1.1) * 0.2 + Math.sin(z * 0.8 - t * 0.9 + x * 0.35) * 0.26 + Math.sin((x + z) * 1.9 + t * 1.7) * 0.05;
    p.set(x, -vh * 0.62 + h + (r / rows) * 0.7, z);
    e.set(-Math.PI / 2 + 0.28 + Math.cos(z * 0.8 - t * 0.9 + x * 0.35) * 0.3, Math.cos(x * 0.9 + t * 1.1) * 0.22, 0);
    o.setFromEuler(e);
    SZ[k] = gap * 0.9;
  };

  // --- Input ---
  const ptr = { x: 0, y: 0, sx: 0, sy: 0, on: 0, goal: 0 };
  const hit = new T.Vector3(), shock = { x: 0, y: 0, age: 9 };
  const move = (ev: PointerEvent) => {
    ptr.x = (ev.clientX / W) * 2 - 1;
    ptr.y = 1 - (ev.clientY / H) * 2;
    ptr.goal = 1;
  };
  const leave = () => (ptr.goal = 0);
  const down = (ev: PointerEvent) => {
    move(ev);
    shock.x = ptr.x * vw * 0.5;
    shock.y = ptr.y * vh * 0.5;
    shock.age = 0;
  };
  const up2 = (ev: PointerEvent) => ev.pointerType !== "mouse" && leave();

  // --- Frame ---
  let frame = 0, before = 0, t = 0, dead = false, ready = false, at = -1, active = 0, turn = 0, turnAge = 0, changed = -9, lastY = window.scrollY, speed = 0, lean = 0;
  let slow = 0, counted = 0, intro = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const raw = now - before;
    before = now;
    const y = window.scrollY;
    if (y > coverTop + 40 && y + H < coverEnd - 40) { lastY = y; return; } // hidden behind the experience section
    const dt = clamp(raw / 1000, 0.001, 0.04);
    t += dt;
    speed += ((y - lastY) / H / dt - speed) * (1 - Math.exp(-dt * 9));
    lastY = y;
    lean += (clamp(speed, -1.6, 1.6) - lean) * (1 - Math.exp(-dt * 5));
    intro = Math.min(1, intro + dt / 2.6);

    // Quality governor: if frames keep running long, draw fewer pixels.
    if (ready && raw < 200) {
      counted++;
      if (raw > 21) slow++;
      if (counted >= 90) {
        if (slow > 30 && cap > 1) { cap = Math.max(1, cap - 0.35); size(); }
        else if (slow > 45 && bloom.enabled) bloom.enabled = false;
        counted = slow = 0;
      }
    }

    // Where we are: scene index plus progress into the next one.
    let goal = 0;
    for (let i = 1; i < stages.length; i++) goal += clamp((y + H - stages[i].top) / (H * 0.94));
    if (at < 0) at = goal;
    at += (goal - at) * (1 - Math.exp(-dt * 11));
    if (Math.abs(goal - at) < 0.0004) at = goal;
    const ia = Math.min(stages.length - 1, Math.floor(at)), ib = Math.min(stages.length - 1, ia + 1), k = at - ia;
    const A = stages[ia], B = stages[ib], moving = k > 0.0005;

    const nowActive = k > 0.42 ? ib : ia;
    turnAge += dt;
    if (nowActive !== active) { active = nowActive; turn = 0; turnAge = 0; changed = t; }
    else if (turnAge > 6.2 && stages[active].layers.length > 1 && stages[active].form === "wall") { turn++; turnAge = 0; changed = t; }

    const kc = smooth(clamp((k - 0.1) / 0.8)), bu = (back.material as T.ShaderMaterial).uniforms;
    bu.a.value.lerpColors(A.a, B.a, kc);
    bu.b.value.lerpColors(A.b, B.b, kc);
    bu.t.value = t;
    uniforms.glow.value = mix(A.form === "sea" ? 0.4 : 0.74, B.form === "sea" ? 0.4 : 0.74, kc);
    uniforms.rim.value.lerpColors(A.rim, B.rim, kc);

    ptr.on += (ptr.goal - ptr.on) * (1 - Math.exp(-dt * 6));
    ptr.sx += (ptr.x - ptr.sx) * (1 - Math.exp(-dt * 7));
    ptr.sy += (ptr.y - ptr.sy) * (1 - Math.exp(-dt * 7));
    camera.position.set(ptr.sx * 0.55, ptr.sy * 0.34, 10 - Math.sin(Math.PI * k) * 0.7);
    camera.lookAt(0, 0, 0);
    camera.rotateZ(-lean * 0.012);
    camera.updateMatrixWorld();
    hit.set(ptr.sx, ptr.sy, 0.5).unproject(camera).sub(camera.position).normalize();
    hit.multiplyScalar(-camera.position.z / hit.z).add(camera.position);
    shock.age += dt;

    prepare(group[0], A, t, lean);
    if (moving) prepare(group[1], B, t, lean);
    const lanesOn = A.form === "lanes" ? 1 - k : B.form === "lanes" ? k : 0;
    const open = ease(intro);

    for (let i = 0; i < N; i++) {
      const i2 = i * 2, i3 = i * 3, i4 = i * 4;
      if (lanesOn > 0) {
        let lane = 0, sum = shares[0];
        while (lane < 3 && r3[i] > sum) sum += shares[++lane];
        laneAt[i] += (lane - laneAt[i]) * (1 - Math.exp(-dt * 3.2));
      }
      place(0, A, i, t);
      const p = P[0], o = Q[0];
      let sz = SZ[0], air = 0;
      if (moving) {
        const w = smooth(clamp(k * 1.55 - wait[i] * 0.55));
        if (w > 0) {
          place(1, B, i, t);
          air = Math.sin(Math.PI * w);
          p.lerp(P[1], w);
          o.slerp(Q[1], w);
          sz = mix(sz, SZ[1], w);
          // Pieces leave on their own curved paths and turn once in flight.
          p.x += air * (axis[i3] * 1.7 + Math.sin(w * 5 + r1[i] * TAU) * 0.35);
          p.y += air * (axis[i3 + 1] * 1.5 + Math.cos(w * 5 + r2[i] * TAU) * 0.35);
          p.z += air * (0.6 + axis[i3 + 2] * 2.1);
          o.multiply(q.setFromAxisAngle(s3.fromArray(axis, i3), w * TAU * (r4[i] > 0.5 ? 1 : -1)));
        }
      }
      if (open < 1) {
        const w = clamp(open * 1.7 - wait[i] * 0.7), far = 1 - w * w * (3 - 2 * w);
        p.x += far * axis[i3] * 9;
        p.y += far * (axis[i3 + 1] * 6 + 1.5);
        p.z += far * (axis[i3 + 2] * 5 - 5);
        o.multiply(q.setFromAxisAngle(s3.fromArray(axis, i3), far * 7));
        sz *= smooth(clamp(w * 3));
      }

      // Cursor and click push tiles on springs.
      const dx = p.x - hit.x, dy = p.y - hit.y, d2 = dx * dx + dy * dy;
      const near = Math.exp(-d2 * 1.9) * ptr.on;
      let gx = dx * near * 0.5, gy = dy * near * 0.5, gz = near * 0.75;
      if (shock.age < 1.6) {
        const sx = p.x - shock.x, sy = p.y - shock.y, d = Math.sqrt(sx * sx + sy * sy), ring = d - shock.age * 6;
        const push = Math.exp(-ring * ring * 5) * (1 - shock.age / 1.6) * 1.3;
        gz += push;
        gx += (sx / (d + 0.2)) * push * 0.35;
        gy += (sy / (d + 0.2)) * push * 0.35;
      }
      gy -= lean * (r2[i] - 0.5) * 0.2; // a fast scroll shakes the pieces loose
      gz += Math.abs(lean) * r1[i] * 0.22;
      for (let a = 0; a < 3; a++) {
        const g = a === 0 ? gx : a === 1 ? gy : gz;
        vel[i3 + a] += ((g - off[i3 + a]) * 95 - vel[i3 + a] * 11) * dt;
        off[i3 + a] += vel[i3 + a] * dt;
      }
      p.x += off[i3];
      p.y += off[i3 + 1];
      p.z += off[i3 + 2];
      const tilt = near * 1.1;
      if (tilt > 0.01) o.premultiply(q.setFromEuler(e.set(-dy * tilt, dx * tilt, 0)));

      // Flip to the screen this scene wants, in a wave.
      if (t > changed + wait[i] * 1.1) wanted[i] = screenFor(stages[active], i, turn);
      const back180 = Math.round(angGoal[i] / Math.PI) & 1;
      if (layerA[i2 + back180] !== wanted[i] && angGoal[i] - ang[i] < 0.2) {
        layerA[i2 + (1 - back180)] = wanted[i];
        angGoal[i] += Math.PI;
      }
      ang[i] += (angGoal[i] - ang[i]) * (1 - Math.exp(-dt * 6.5));
      if (ang[i] > 0.001) o.multiply(q.setFromAxisAngle(up, ang[i]));

      // Department colours, applied as a tile passes the gate.
      const f = lanesOn > 0 ? flow(i, t) : 0;
      const known = smooth(clamp((f - 0.32) / 0.1)), li = clamp(Math.round(laneAt[i]), 0, 3) | 0, lc = lanes[li];
      tintA[i4] = mix(0.1, lc.r, known);
      tintA[i4 + 1] = mix(0.15, lc.g, known);
      tintA[i4 + 2] = mix(0.24, lc.b, known);
      tintA[i4 + 3] = smooth(clamp(lanesOn * 1.6 - 0.3));

      pos[i3] = p.x; pos[i3 + 1] = p.y; pos[i3 + 2] = p.z;
      m.compose(p, o, s3.set(sz, sz, sz));
      m.toArray(tiles.instanceMatrix.array, i * 16);
    }
    tiles.instanceMatrix.needsUpdate = layerB.needsUpdate = tintB.needsUpdate = true;

    if (lanesOn > 0.02 && opts.labels.length) {
      opts.labels.forEach((el, n) => {
        v.set((wide ? vw * 0.23 : 0) + (n - 1.5) * (wide ? vw * 0.115 : vw * 0.225), -vh * (wide ? 0.4 : 0.425), 0).project(camera);
        el.style.transform = `translate3d(${((v.x + 1) * W) / 2}px, ${((1 - v.y) * H) / 2}px, 0) translateX(-50%)`;
        el.style.opacity = String(smooth(clamp(lanesOn * 3 - 2)));
      });
    } else for (const el of opts.labels) el.style.opacity = "0";

    last.uniforms.time.value = t;
    last.uniforms.bend.value = Math.min(1, Math.abs(lean));
    composer.render(dt);
    if (!ready) { ready = true; opts.onReady(); }
  };

  const lost = (ev: Event) => {
    ev.preventDefault();
    dispose();
    opts.onLost();
  };
  const watch = new ResizeObserver(size);
  const dispose = () => {
    if (dead) return;
    dead = true;
    abort.abort();
    cancelAnimationFrame(frame);
    watch.disconnect();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", down);
    window.removeEventListener("pointerup", up2);
    document.documentElement.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("webglcontextlost", lost);
    texture.dispose(); env.dispose(); geometry.dispose(); material.dispose();
    back.geometry.dispose(); (back.material as T.Material).dispose();
    catcher.geometry.dispose(); (catcher.material as T.Material).dispose();
    key.shadow.map?.dispose(); tiles.dispose(); target.dispose(); bloom.dispose(); composer.dispose(); renderer.dispose();
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerdown", down, { passive: true });
  window.addEventListener("pointerup", up2, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", lost);
  size();
  watch.observe(document.body);
  await renderer.compileAsync(scene, camera).catch(() => undefined); // avoids a stall on the first frame
  if (!dead) frame = requestAnimationFrame((n) => { before = n; tick(n); });

  return {
    setShares(next) {
      const sum = next.reduce((a, b) => a + b, 0);
      shares = sum > 0 ? next.map((s) => s / sum) : [0.25, 0.25, 0.25, 0.25];
    },
    dispose,
  };
}
