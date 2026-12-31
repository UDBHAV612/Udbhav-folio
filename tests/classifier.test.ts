import assert from "node:assert/strict";
import { test } from "node:test";
import { classify, desks } from "../lib/classifier.ts";

const unseen: [string, (typeof desks)[number]][] = [
  ["There is a huge pothole outside the hospital", "Roads"],
  ["Garbage is piling up beside the bus stop", "Sanitation"],
  ["The tap has been dry since Monday", "Water"],
  ["Power goes off every night at nine", "Electricity"],
];
for (const [text, desk] of unseen) {
  test(`routes "${text}"`, () => assert.equal(classify(text).desk, desk));
}
test("hands unknown words to a person", () => {
  assert.equal(classify("zxcv qwerty").desk, null);
  assert.equal(classify("   ").desk, null);
});
test("marks the words that decided it", () => {
  const r = classify("There is a huge pothole here");
  assert.equal(r.words.find((w) => w.text === "pothole")?.pull, 1);
  assert.equal(r.words.find((w) => w.text === "There")?.pull, 0);
});
