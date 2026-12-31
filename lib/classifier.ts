// TF-IDF features into a softmax linear model, trained in the browser on the
// examples below. Same technique as the complaint project, not the same model.
export const desks = ["Electricity", "Water", "Roads", "Sanitation"] as const;
export type Desk = (typeof desks)[number];

const examples: Record<Desk, string[]> = {
  Electricity: [
    "no power in our building since morning",
    "street light is not working at night",
    "transformer sparking near the school",
    "electricity bill is wrong this month",
    "voltage keeps dropping and the fan stops",
    "electric wire hanging low over the lane",
    "power cut every evening in our area",
    "electric pole is leaning and lights flicker",
    "meter shows wrong units and current goes off",
  ],
  Water: [
    "no water supply for three days",
    "tap water is dirty and brown",
    "water pipe leaking outside our house",
    "low water pressure on the second floor",
    "drinking water smells bad",
    "water tanker did not come today",
    "pipeline burst and water is wasted",
    "borewell is dry and the taps are empty",
    "water bill charged twice",
  ],
  Roads: [
    "big pothole on the main road",
    "road is broken after the rain",
    "traffic signal is not changing at the junction",
    "speed breaker needed near the school road",
    "footpath tiles are broken and people trip",
    "potholes caused a bike accident",
    "road was dug up and never repaired",
    "manhole cover missing on the street",
    "bridge road has cracks and traffic is slow",
  ],
  Sanitation: [
    "garbage has not been collected for a week",
    "drain is blocked and overflowing",
    "dustbin is full and smells bad",
    "sewage overflowing on the lane",
    "mosquitoes breeding in the open drain",
    "public toilet is dirty",
    "dead animal lying near the market",
    "people dump waste and trash on the corner",
    "garbage truck skips our street",
  ],
};

const stop = new Set(
  "a an and are at been by did for from has have in is it its my near no not of on our over the they this to was were with outside after".split(" "),
);

export const normalise = (word: string) => {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w || stop.has(w)) return "";
  return w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
};

type Model = { vocab: Map<string, number>; idf: number[]; weights: number[][] };

const softmax = (z: number[]) => {
  const top = Math.max(...z);
  const e = z.map((v) => Math.exp(v - top));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
};

function vectorise(text: string, vocab: Map<string, number>, idf: number[]) {
  const vec = new Map<number, number>();
  for (const raw of text.split(/\s+/)) {
    const i = vocab.get(normalise(raw));
    if (i !== undefined) vec.set(i, (vec.get(i) ?? 0) + idf[i]);
  }
  const norm = Math.hypot(...vec.values()) || 1;
  for (const [i, v] of vec) vec.set(i, v / norm);
  return vec;
}

function train(): Model {
  const docs = desks.flatMap((d, y) => examples[d].map((text) => ({ text, y })));
  const vocab = new Map<string, number>();
  const df: number[] = [];
  for (const { text } of docs) {
    for (const w of new Set(text.split(/\s+/).map(normalise))) {
      if (!w) continue;
      if (!vocab.has(w)) {
        vocab.set(w, vocab.size);
        df.push(0);
      }
      df[vocab.get(w)!]++;
    }
  }
  const idf = df.map((n) => Math.log((1 + docs.length) / (1 + n)) + 1);
  const weights = desks.map(() => new Array<number>(vocab.size).fill(0));
  const rows = docs.map((d) => ({ x: vectorise(d.text, vocab, idf), y: d.y }));
  for (let epoch = 0; epoch < 120; epoch++) {
    for (const { x, y } of rows) {
      const p = softmax(weights.map((w) => dot(w, x)));
      weights.forEach((w, k) => {
        const err = p[k] - (k === y ? 1 : 0);
        for (const [i, v] of x) w[i] -= 0.5 * (err * v + 0.0005 * w[i]);
      });
    }
  }
  return { vocab, idf, weights };
}

const dot = (w: number[], x: Map<number, number>) => {
  let sum = 0;
  for (const [i, v] of x) sum += w[i] * v;
  return sum;
};

let model: Model | null = null;

export type Result = {
  desk: Desk | null; // null when no word is known: a person should read it
  share: number;
  shares: number[]; // one per desk, in the order of `desks`
  words: { text: string; pull: number }[]; // pull: 0..1 toward the chosen desk
};

export function classify(text: string): Result {
  model ??= train();
  const { vocab, idf, weights } = model;
  const raw = text.trim().split(/\s+/).filter(Boolean);
  const x = vectorise(text, vocab, idf);
  if (!x.size) return { desk: null, share: 0, shares: desks.map(() => 0), words: raw.map((t) => ({ text: t, pull: 0 })) };
  const p = softmax(weights.map((w) => dot(w, x)));
  const best = p.indexOf(Math.max(...p));
  const pulls = raw.map((t) => {
    const i = vocab.get(normalise(t));
    return i === undefined ? 0 : Math.max(0, weights[best][i] * (x.get(i) ?? 0));
  });
  const top = Math.max(...pulls, 1e-6);
  return {
    desk: desks[best],
    share: p[best],
    shares: p,
    words: raw.map((t, i) => ({ text: t, pull: pulls[i] / top })),
  };
}
