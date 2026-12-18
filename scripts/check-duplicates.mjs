import assert from "node:assert/strict";
import { all, passages } from "./common.mjs";
const normalize = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\p{P}\s]+/gu, " ")
    .trim();
for (const list of [
  all.map((q) => q.id),
  all.map((q) => normalize(q.prompt)),
  Object.values(passages).map(normalize),
]) {
  const seen = new Set();
  for (const v of list) {
    assert.ok(!seen.has(v), "Duplicate " + v);
    seen.add(v);
  }
}
const words = all.map((q) => new Set(normalize(q.prompt).split(" ")));
for (const [i, a] of words.entries())
  for (const [j, b] of words.slice(0, i).entries()) {
    const intersection = [...a].filter((x) => b.has(x)).length;
    if (intersection / (a.size + b.size - intersection) > 0.78)
      console.warn("Check similarity", all[i].id, all[j].id);
  }
console.log("No repeated IDs, normalized prompts or passages.");
