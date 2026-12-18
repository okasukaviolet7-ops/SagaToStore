import assert from "node:assert/strict";
import { all } from "../scripts/common.mjs";
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => i + a);
const near = (a, b) => Math.abs(a - b) < 1e-8;
const locale = (n) => n.toLocaleString("id-ID");
const run = (k, values) =>
  values.forEach((v, i) => {
    const q = all.find((q) => q.topic === k && Number(q.id.slice(3)) === i + 1);
    if (typeof v === "function") assert.ok(v(q.options[q.answer]), q.id);
    else assert.equal(q.options[q.answer], String(v), q.id);
  });
const one = range(1, 100);
const find = (f) => one.find(f);
const pairs = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
const dice = pairs(range(1, 6), range(1, 6)).filter(([x, y]) => x + y === 8);
const median = (x) => {
  let a = [2, 4, 7, 9, 15, x].sort((a, b) => a - b);
  return (a[2] + a[3]) / 2;
};
run(2, [
  1.25 * 0.8 === 1 ? "Sama" : "",
  find((n) => (n * 5) / 8 + 12 === (n * 7) / 8),
  6 * (1 - 2 * (1 / 6 + 1 / 12)),
  find((n) => 60 + n > 75),
  Math.round(200 * (1 - 0.9 ** 2)),
  find((n) => (3 * n) / 8 + 12 === (5 * n) / 8 - 12),
  locale(2 / (1 / 12 + 1 / 18)) + " km/jam",
  180 / 15,
  Math.round(112 / 0.8 - 100) + "%",
  (75 - 15) / (8 - 2) + " menit",
  (v) => v === "41⅔%" && near((0.55 + 0.6 - 0.9) / 0.6, 5 / 12),
  (80 * 0.75) / 0.8 + " kg",
  (v) => v === "6 ∶ 5" && near(0.8 * 1.5, 6 / 5),
  34 * 2 + 12 + 3,
  Math.round((24 / 20 - 1) * 100) + "%",
]);
const x = (3 + Math.sqrt(5)) / 2;
run(7, [
  find((t) => 3 * (t + 1) - 2 === 16),
  find((t) => (t * t - 9) / (t - 3) === 8),
  Math.round(x * x + 1 / x ** 2),
  5 - (2 * (13 - 5)) / 4,
  one.filter((t) => t * t - 7 * t + 10 === 0).reduce((a, t) => a + t * t, 0),
  (2 * -3 + 3) ** 2,
  range(-20, 20).filter((t) => -2 < (3 * t - 1) / 2 && (3 * t - 1) / 2 <= 7)
    .length,
  Math.log(4) / Math.log(2),
  one.filter((k) => 36 - 4 * k > 0).at(-1),
  pairs(one, one)
    .filter(([a, b]) => 2 * a + b === 11 && a - b === 1)
    .map(([a, b]) => a + 2 * b)[0],
  Math.min(...one.map((t) => t * t - 4 * t + 7)),
  6 - -1,
  Math.min(...one.map((t) => t + 16 / t)),
  4 + (8 - 2) / 2,
  find((v) => v * 3 - 2 === 9 * 4 - 8),
]);
const groups = pairs(range(1, 6), range(1, 6)).filter(([a, b]) => a < b);
const conditional = range(1, 12).filter((n) => n % 2 === 0 || n % 3 === 0);
run(8, [
  locale((3 + 6 + 8 + 10 + 14) / 5),
  "3/10",
  8 * 75 - (8 * 72 - 54),
  dice.filter((a) => a.includes(3)).length + "/" + dice.length,
  (20 * 75 + 30 * 85) / 50,
  groups.filter(([a, b]) => a <= 2 && b > 2).length + "/" + groups.length,
  3 * 10 - 7 - (3 * 4 - 7),
  range(0, 444)
    .map((n) => String(n).padStart(3, "0"))
    .filter(
      (s) => /^[0-4]{3}$/.test(s) && new Set(s).size === 3 && +s % 2 === 0,
    ).length,
  40 - 12 - 9,
  locale(0.6 + 0.7 - 1),
  "7/8",
  find((n) => median(n) === 8),
  50 - 28 - 25 + 10 + "/50",
  conditional.filter((n) => n % 4 === 0).length + "/" + conditional.length,
  (v) => v === "8/11" && near(2 / 3 / (2 / 3 + 1 / 4), 8 / 11),
]);
const feasible = pairs(range(0, 12), range(0, 24)).filter(
  ([t, d]) => 20 * t + 10 * d <= 240 && 10 * t + 15 * d <= 180,
);
const gaps = [6, 30, 54].map((n) => Math.ceil((n + 4) / 18) * 18 - n);
run(14, [
  find((t) => 12 + 4 * t < 6 + 6 * t) + " jam",
  find((n) => 6 / (20 + n) === 0.24) + " liter",
  "Rp" + (28 + (60 * (40 - 28)) / 30) + " ribu",
  ((180 - 60) * 60) / 36 + " menit",
  Math.max(...feasible.filter(([t]) => t === 6).map(([t, d]) => d)),
  (v) =>
    v === "2t + d ≤ 24 dan 2t + 3d ≤ 36" &&
    pairs(range(0, 25), range(0, 25)).every(
      ([t, d]) =>
        (2 * t + d <= 24 && 2 * t + 3 * d <= 36) ===
        (20 * t + 10 * d <= 240 && 10 * t + 15 * d <= 180),
    ),
  Math.max(...feasible.map(([t, d]) => 30 * t + 24 * d)),
  "07." + (54 + gaps[2] - 60),
  find((n) => n % 18 === 0 && n % 24 === 0),
  Math.min(...gaps) + " menit",
  find((n) => 15 * n > 180 + 6 * n) + " gelas",
  "Rp" + (40 * 15 - 50 * 6 - 180) + " ribu",
  one.filter((d) => 450 + 450 * (1 - d / 100) >= 540).at(-1) + "%",
  28 * 15 === 180 + 40 * 6 ? "Impas" : "",
  Math.ceil((13 * 1.5 + 15) / 12),
]);
const pi = 22 / 7;
run(15, [
  locale((6 * 25000) / 1e5),
  12 * 8 - 10 * 6 + " m²",
  locale(3.14 * 800) + " liter",
  (12 / 2) * 1.5 + " m",
  ((600 / 50) * 400) / 40,
  ((((600 / 50) * 400) / 40) * 240) / 30,
  Math.floor(300 / 40),
  160 + 70 * pi + " m",
  7 * pi + " m",
  locale(80 * 70 + pi * 35 ** 2) + " m²",
  Math.hypot(4, 3) + " m",
  (2 * 12 * 5) / 1.5,
  (8 * 3 * 12) / 2 + " m³",
  (v) =>
    v === "√52/5" &&
    near(Math.hypot(4, 6) / Math.hypot(4, 3), Math.sqrt(52) / 5),
  (v) => v === "4/3 m" && near((Math.sqrt(160 / 40) * 8) / 12, 4 / 3),
]);
const key = (id) =>
  all.find((q) => q.id === id).options[all.find((q) => q.id === id).answer];
assert.equal(key("10-03"), (4 / 20) * 100 + "%");
assert.equal(key("10-05"), 12 / 0.8 + " kWh");
assert.equal(key("10-07"), 12 - 10 * 0.8 + " kWh");
assert.equal(key("10-13"), "Turun " + (150 - 100 - (168 - 120)) + " MWh");
console.log(
  "79 key regressions including enumeration, unit conversions and optimization.",
);
