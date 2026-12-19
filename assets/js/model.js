// Pure functions shared by the calculator, the planning tools and Node tests.
export const emptyPlus = () => ({
  version: 1,
  grades: {
    school: "SMA",
    curriculum: "Merdeka",
    major: "",
    scale: 100,
    n: 5,
    rows: ["Bahasa Indonesia", "Bahasa Inggris", "Matematika"].map(subject),
    tka: [],
  },
  profile: {},
  scores: [],
  snbp: [],
  snbt: [],
  favorite: [],
  compare: [],
  recent: {},
  notes: [],
  cards: [],
  reasons: {},
  reports: [],
  speech: { speed: 1, volume: 1, voice: "", muted: false },
});
export function subject(name) {
  return {
    name,
    terms: Array(7).fill(true),
    values: Array(7).fill(""),
    support: false,
  };
}
export function upgrade(p) {
  if (p === undefined) return emptyPlus();
  const check = (b) => {
    if (!b) throw Error("Invalid backup");
  };
  const str = (x) => typeof x === "string" && x.length <= 30000;
  const dict = (x) =>
    x &&
    typeof x === "object" &&
    !Array.isArray(x) &&
    Object.values(x).every(str);
  const list = (a, f) => Array.isArray(a) && a.every(f);
  check(
    p?.version === 1 && dict(p.profile) && dict(p.reasons) && dict(p.recent),
  );
  const g = p.grades;
  check(
    [4, 10, 100].includes(g.scale) &&
      Number.isInteger(g.n) &&
      g.n >= 1 &&
      g.n <= 7 &&
      [g.school, g.curriculum, g.major].every(str),
  );
  check(
    list(
      g.rows,
      (r) =>
        str(r.name) &&
        typeof r.support === "boolean" &&
        list(r.values, str) &&
        r.values.length === 7 &&
        list(r.terms, (x) => typeof x === "boolean") &&
        r.terms.length === 7,
    ) && list(g.tka, dict),
  );
  for (let k of ["snbp", "snbt", "favorite", "compare"])
    check(
      list(p[k], (v) => str(v) && /^(\d{4}|\d{8})$/.test(v)) &&
        new Set(p[k]).size === p[k].length,
    );
  check(p.snbp.length <= 2 && p.snbt.length <= 4 && p.compare.length <= 4);
  check(
    list(p.notes, dict) &&
      list(p.reports, dict) &&
      list(
        p.cards,
        (c) =>
          str(c.front) &&
          str(c.back) &&
          str(c.due) &&
          Number.isInteger(c.interval) &&
          c.interval >= 0 &&
          c.interval <= 365,
      ),
  );
  check(list(p.scores, (x) => dict(x) && str(x.source) && str(x.year)));
  let s = p.speech;
  check(
    str(s.voice) &&
      typeof s.muted === "boolean" &&
      Number.isFinite(s.volume) &&
      Number.isFinite(s.speed),
  );
  return p;
}
export function grade(value, max) {
  let v = String(value ?? "")
    .trim()
    .replace(",", ".");
  if (!v) return null;
  return /^\d+(\.\d+)?$/.test(v) && Number(v) <= max ? Number(v) : NaN;
}
const valid = (a) => a.filter(Number.isFinite);
export const mean = (a) => {
  let ns = valid(a);
  return ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : null;
};
export function summary(g) {
  const rows = g.rows.map((r) => {
    let values = r.values
      .slice(0, g.n)
      .map((x, i) => (r.terms[i] ? grade(x, g.scale) : undefined));
    return { ...r, values, avg: mean(values) };
  });
  const terms = Array.from({ length: g.n }, (_, i) =>
    mean(rows.map((r) => r.values[i])),
  );
  const averages = valid(terms),
    sem = mean(averages),
    all = rows.flatMap((r) => r.values);
  const ranked = rows
    .filter((r) => r.avg !== null)
    .sort((a, b) => b.avg - a.avg);
  return {
    rows,
    ranked,
    terms,
    avg: mean(all),
    count: valid(all).length,
    sem,
    subject: mean(rows.map((r) => r.avg)),
    support: mean(rows.filter((r) => r.support).flatMap((r) => r.values)),
    invalid: all.filter(Number.isNaN).length,
    missing: all.filter((v) => v === null).length,
    delta: averages.length < 2 ? null : averages.at(-1) - averages[0],
    sd:
      averages.length < 2
        ? null
        : Math.sqrt(mean(averages.map((x) => (x - sem) ** 2))),
  };
}
export function metrics(history, year) {
  const { seats: s, applicants: a, accepted: n } = history[year] || {};
  const ratio = (x, y) =>
    Number.isFinite(x) && x >= 0 && y > 0 ? x / y : null;
  const percent = (x, y) => {
    let r = ratio(x, y);
    return r === null ? null : 100 * r;
  };
  return {
    rate: percent(n, a),
    capacity: percent(s, a),
    competition: ratio(a, s),
  };
}
export function choiceChecks(path, selected, profile, rules) {
  const r = rules[path],
    n = selected.length,
    out = [];
  const add = (status, text) => out.push({ status, text });
  add(
    n >= 1 && n <= r.max && new Set(selected.map((x) => x.id)).size === n,
    "Pilih 1–" + r.max + " prodi berbeda.",
  );
  if (path === "snbp") {
    if (r.localIfTwo && n === 2)
      add(
        !profile.province
          ? null
          : selected.some((s) => s.provinces.includes(profile.province))
            ? true
            : selected.some((s) => !s.provinces.length)
              ? null
              : false,
        "Dua pilihan perlu minimal satu PTN di provinsi sekolah. Cocokkan lagi dengan wilayah resmi tahun seleksi.",
      );
    add(
      !profile.eligible ? null : profile.eligible === "Ya",
      "Siswa eligible kelas terakhir dan terdaftar di PDSS.",
    );
    if (r.completeTka)
      add(
        !profile.tka ? null : profile.tka === "Ya",
        "Nilai TKA lengkap. Angka yang diisi di sini bersifat opsional.",
      );
  } else {
    const count = selected.filter((s) => s.degree === "S1").length;
    if (n >= 3)
      add(
        !!r.academicCounts[n]?.includes(count) &&
          (!r.requireD3[n]?.includes(count) ||
            selected.some((s) => s.degree === "D3")),
        "Periksa komposisi akademik dan vokasi, termasuk syarat D3.",
      );
    add(
      !profile.grad ? null : r.graduates.includes(+profile.grad),
      "Tahun kelulusan " + r.graduates.join(", ") + ".",
    );
    add(
      !profile.previous ? null : profile.previous === "Tidak",
      "Belum lulus SNBP " + r.excludedSNBP.join(", ") + ".",
    );
  }
  for (const s of selected)
    if (s.portfolio !== "Tidak Ada")
      add(
        !profile["port" + s.id] ? null : profile["port" + s.id] === "Ya",
        s.name + " · siapkan portofolio " + s.portfolio + ".",
      );
  return out;
}
