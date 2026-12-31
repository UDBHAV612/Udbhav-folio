"use client";
import { useEffect, useRef } from "react";
import { desks } from "@/lib/classifier";
import { laneColours } from "@/lib/world/scenes";
import type { World as Engine } from "@/lib/world/engine";

/**
 * The live 3D layer behind the homepage. Without WebGL, or with reduced motion
 * on, `data-world` becomes "off" and the still product images show instead.
 */
export function World() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const off = () => {
      root.dataset.world = "off";
      // The still versions of these two sections are dark, so their text turns light.
      document.querySelectorAll<HTMLElement>('.hero, .act[data-world="adstudio"]').forEach((el) => { el.dataset.tone = "light"; });
      if (window.scrollY < window.innerHeight) root.dataset.tone = "light";
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      off();
      return () => { delete root.dataset.world; };
    }
    let world: Engine | undefined;
    let gone = false;
    let shares: number[] | undefined;
    const onShares = (e: Event) => {
      shares = (e as CustomEvent<number[]>).detail;
      world?.setShares(shares);
      root.querySelectorAll(".lane-label b").forEach((el, i) => { el.textContent = `${Math.round(shares![i] * 100)}%`; });
    };
    window.addEventListener("classified", onShares);
    root.dataset.world = "loading";
    import("@/lib/world/engine")
      .then(({ createWorld }) => {
        if (gone) return;
        return createWorld(canvas.current!, [...document.querySelectorAll<HTMLElement>("[data-world]:not(html)")], {
          labels: [...document.querySelectorAll<HTMLElement>(".lane-label")],
          cover: document.querySelector<HTMLElement>("[data-cover]"),
          onReady: () => { root.dataset.world = "on"; },
          onLost: off,
        });
      })
      .then((w) => {
        if (gone) return w?.dispose();
        world = w;
        if (shares) w?.setShares(shares);
      })
      .catch((err) => {
        if (gone) return;
        console.warn("The 3D scene could not start, so still images are shown.", err);
        off();
      });
    return () => {
      gone = true;
      window.removeEventListener("classified", onShares);
      world?.dispose();
      delete root.dataset.world;
    };
  }, []);

  return (
    <div className="world" aria-hidden="true">
      <canvas ref={canvas} />
      {desks.map((d, i) => (
        <span key={d} className="lane-label" style={{ "--lane": laneColours[i] } as React.CSSProperties}>{d} <b /></span>
      ))}
    </div>
  );
}
