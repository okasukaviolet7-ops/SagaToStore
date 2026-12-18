import assert from "node:assert/strict";
import { ids, exam, practice, config } from "./common.mjs";
assert.equal(config.total, 160);
assert.equal(config.minutes, 195);
assert.deepEqual(
  config.sections.map((s) => s[1]),
  [30, 20, 20, 20, 30, 20, 20],
);
assert.equal(new Set(ids).size, config.total);
assert.deepEqual(
  ids,
  exam.map((q) => q.id),
);
assert.ok(
  !practice.some(
    (q) =>
      ids.includes(q.id) ||
      (q.passage && exam.some((e) => e.passage === q.passage)),
  ),
);
let offset = 0;
for (const [i, [name, count]] of config.sections.entries()) {
  assert.ok(exam.slice(offset, offset + count).every((q) => q.subject === i));
  console.log(
    name,
    practice.filter((q) => q.subject === i).length,
    "practice +",
    count,
    "reserved",
  );
  offset += count;
}
assert.deepEqual(
  [0, 1, 2].map((i) => exam.filter((q) => q.topic === i).length),
  [10, 10, 10],
);
