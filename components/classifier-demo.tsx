"use client";
import { useEffect, useMemo, useState } from "react";
import { classify, desks } from "@/lib/classifier";

const samples = [
  "Huge pothole near the bus stop, two bikes fell",
  "No power since last night",
  "Garbage pile is growing beside the market",
  "Brown water is coming from the tap",
];

export function ClassifierDemo() {
  const [text, setText] = useState(samples[0]);
  const result = useMemo(() => classify(text), [text]);
  const next = () => setText(samples[(samples.indexOf(text) + 1) % samples.length]);
  const empty = !text.trim();
  // The 3D tiles on the homepage sort themselves by these numbers.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("classified", { detail: result.shares }));
  }, [result]);

  return (
    <div className="demo">
      <label htmlFor="complaint">Type a complaint</label>
      <textarea id="complaint" rows={2} maxLength={140} value={text} onChange={(e) => setText(e.target.value)} />
      <button className="textlink" onClick={next}>Try another example</button>

      <p className="demo-words" aria-hidden="true">
        {result.words.map((w, i) => (
          <span key={`${i}-${w.text}`} style={{ "--pull": w.pull } as React.CSSProperties}>{w.text}</span>
        ))}
      </p>

      <ul className="demo-bars">
        {desks.map((d, i) => (
          <li key={d} data-on={result.desk === d}>
            <span>{d}</span>
            <span className="track"><span style={{ transform: `scaleX(${result.shares[i]})` }} /></span>
            <span className="value">{Math.round(result.shares[i] * 100)}%</span>
          </li>
        ))}
      </ul>
      <p className="demo-verdict" aria-live="polite">
        {empty
          ? "Write something and the model will read it."
          : result.desk
            ? `Routed to ${result.desk}.`
            : "The model doesn't know these words, so it would go to a person."}
      </p>
      <p className="small">
        This runs in your browser. It is a small model trained on 36 examples, using the same technique as the full project.
      </p>
    </div>
  );
}
