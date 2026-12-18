import fs from "node:fs";
import assert from "node:assert/strict";
import {
  config,
  all,
  practice,
  index,
  topics,
  lessons,
  passages,
} from "./common.mjs";
const text = (t) => typeof t === "string" && t.trim().length > 0;
const exists = (p) => assert.ok(fs.existsSync(p) && fs.statSync(p).size > 0, p);
assert.equal(index.length, practice.length);
assert.equal(topics.length, lessons.length);
for (const [i, t] of topics.entries()) {
  for (const field of "goal prerequisite concept diagram example solution trap strategy summary".split(
    " ",
  ))
    assert.ok(text(lessons[i][field]), t.name + " " + field);
  assert.ok(practice.filter((q) => q.topic === i).length >= 5, t.name);
}
for (const [id, passage] of Object.entries(passages)) {
  assert.ok(all.some((q) => q.passage === id) && text(passage), id);
  if (passage.includes("|")) {
    const rows = passage
      .split("|")[1]
      .split(";")
      .map((r) => r.split(","));
    assert.ok(
      rows.every((r) => r.length === rows[0].length && r.every(text)),
      id,
    );
  }
}
for (const q of all) {
  const check = (v) => assert.ok(v, "Review " + q.id);
  check(
    /^\d{2}-\d{2,}$/.test(q.id) &&
      q.year === config.year &&
      q.source === "SagaToEdu",
  );
  check(
    Number.isInteger(q.topic) &&
      topics[q.topic]?.s === q.subject &&
      text(q.competency) &&
      q.format === "Pilihan tunggal",
  );
  check(
    Number.isInteger(q.difficulty) && q.difficulty >= 1 && q.difficulty <= 5,
  );
  check(q.passage === null || Object.hasOwn(passages, q.passage));
  if (q.visual !== null && q.visual !== q.passage) {
    check(/^assets\/illustrations\/\w+\.svg$/.test(q.visual));
    exists(q.visual);
  }
  if (q.visual && q.visual === q.passage)
    check(passages[q.visual].includes("|"));
  check(
    text(q.prompt) &&
      Number.isInteger(q.seconds) &&
      q.seconds > 0 &&
      Number.isInteger(q.revision) &&
      q.revision > 0,
  );
  check(
    q.options.length === 4 &&
      q.options.every(text) &&
      new Set(q.options.map((o) => o.trim().normalize("NFC"))).size === 4,
  );
  check(
    Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length,
  );
  check(
    q.rationales.length === q.options.length &&
      q.rationales.every(text) &&
      q.rationales[q.answer] === q.explanation,
  );
  check(
    q.validation.status === "model-reviewed" &&
      typeof q.validation.human === "boolean",
  );
}
for (const [i, q] of practice.entries())
  assert.deepEqual(
    index[i],
    Object.fromEntries(
      ["id", "subject", "topic", "difficulty", "competency", "format"].map(
        (k) => [k, q[k]],
      ),
    ),
  );
for (const path of [
  "assets/fonts/jakarta.woff2",
  "assets/fonts/LICENSE",
  "assets/mascot/saga.svg",
  "assets/illustrations/campus.svg",
  "assets/illustrations/logo.svg",
  "assets/social.jpg",
  "assets/css/site.css",
  ...["app", "art", "core", "pages", "study"].map(
    (n) => "assets/js/" + n + ".js",
  ),
])
  exists(path);
console.log(
  all.length,
  "records,",
  topics.length,
  "lessons,",
  Object.keys(passages).length,
  "passages. Distribution by level:",
  [1, 2, 3, 4, 5].map((i) => all.filter((q) => q.difficulty === i).length),
);
