import { emptyPlus, upgrade } from "./model.js";
export const $ = (s) => document.querySelector(s);
export const esc = (x) =>
  String(x ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const cache = {};
export const data = (path) =>
  (cache[path] ??= fetch("./data/" + path + ".json")
    .then((r) => {
      if (!r.ok) throw Error(path);
      return r.json();
    })
    .catch((e) => {
      delete cache[path];
      throw e;
    }));
export const [config, index] = await Promise.all([
  data("exam-config/2027"),
  data("questions/index"),
]);
export const subjects = config.sections.map((s) => s[0]),
  topics = config.sections.flatMap(([_, n, list], s) =>
    list.map((name) => ({ s, name })),
  );
export const levels = ["", "Dasar", "Mudah", "Sedang", "Sulit", "Lanjutan"];
export const day = (offset = 0, now = Date.now()) => {
  let d = new Date(now);
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, 0),
    String(d.getDate()).padStart(2, 0),
  ].join("-");
};
export const fresh = () => ({
  version: 2,
  plus: emptyPlus(),
  name: "",
  goal: 5,
  weekly: 30,
  saved: [],
  read: [],
  history: [],
  plans: [],
  active: null,
  dark: false,
});
const key = "sagatoedu-v2";
const db = await new Promise((resolve) => {
  try {
    let req = indexedDB.open("saga", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("progress");
    req.onsuccess = () => resolve(req.result);
    req.onerror = req.onblocked = () => resolve(null);
  } catch {
    resolve(null);
  }
});
const restore = () =>
  new Promise((resolve) => {
    if (!db) return resolve(null);
    const req = db
      .transaction("progress")
      .objectStore("progress")
      .get("backup");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
export function migrate(x) {
  if (x?.version === 1)
    x = { ...fresh(), ...x, version: 2, goal: x.goal ?? x.target ?? 5 };
  if (x?.version !== 2) throw Error("version");
  x.plus = upgrade(x.plus);
  return x;
}
let local;
try {
  local = JSON.parse(localStorage.getItem(key));
} catch {}
export let user = migrate(local || (await restore()) || fresh());
let hide;
export function toast(t) {
  $("#toast").textContent = t;
  $("#toast").className = "show";
  clearTimeout(hide);
  hide = setTimeout(() => ($("#toast").className = ""), 3300);
}
export function save() {
  document.documentElement.classList.toggle("dark", user.dark);
  try {
    localStorage.setItem(key, JSON.stringify(user));
  } catch {
    toast("Penyimpanan lokal terbatas. Ekspor data untuk cadangan.");
    try {
      localStorage.removeItem(key);
    } catch {}
  }
  if (db) {
    const tx = db.transaction("progress", "readwrite");
    tx.objectStore("progress").put(user, "backup");
    tx.onabort = () => toast("Gagal memperbarui cadangan peramban.");
  }
}
document.documentElement.classList.toggle("dark", user.dark);
export const finite = (n, max = 1e14) =>
  Number.isFinite(n) && n >= 0 && n <= max;
export const validTopic = (t) => Number.isInteger(t) && !!topics[t];
export function replace(x) {
  user = x;
  save();
}
export const pct = (a, b) => (b ? Math.round((a * 100) / b) : 0);
export function score(rows) {
  const done = rows.filter((r) => r.choice != null).length,
    correct = rows.filter((r) => r.ok).length;
  return {
    done,
    correct,
    wrong: done - correct,
    empty: rows.length - done,
    accuracy: pct(correct, rows.length),
    seconds: Math.round(
      rows.reduce((a, r) => a + r.ms, 0) / 1000 / (rows.length || 1),
    ),
  };
}
export function statistics() {
  const rows = user.history.flatMap((h) => h.rows),
    last = new Map(rows.filter((r) => r.choice != null).map((r) => [r.id, r]));
  const topic = topics.map(({ s, name }, i) => ({
    s,
    name,
    i,
    ...score([...last.values()].filter((r) => r.topic === i)),
  }));
  const ordered = topic
    .filter((t) => t.done)
    .sort((a, b) => a.accuracy - b.accuracy || a.done - b.done);
  const next =
    ordered.find((t) => t.accuracy < 80) ||
    topic.find((t) => !t.done) ||
    ordered[0];
  const days = new Set(
    user.history
      .filter((h) => h.rows.some((r) => r.choice != null))
      .map((h) => h.day),
  );
  let streak = 0,
    offset = days.has(day()) ? 0 : -1;
  while (days.has(day(offset - streak))) streak++;
  const week = Array.from({ length: 7 }, (_, i) => ({
    date: day(i - 6),
    count: user.history
      .filter((h) => h.day === day(i - 6))
      .reduce((a, h) => a + score(h.rows).done, 0),
  }));
  const xp =
    last.size * 4 +
    new Set(rows.filter((r) => r.ok).map((r) => r.id)).size * 6 +
    user.read.length * 15;
  return {
    ...score(rows),
    rows,
    last,
    topic,
    ordered,
    next,
    week,
    xp,
    streak,
    weekDone: week.reduce((a, w) => a + w.count, 0),
    today: week[6].count,
    level: ["Explorer", "Thinker", "Scholar", "Strategist", "Master"][
      Math.min(4, Math.floor(xp / 200))
    ],
  };
}
export const go = (r) => {
  if (location.hash === "#" + r)
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = r;
};
export const modal = (body) => {
  let d = $("dialog");
  d.innerHTML =
    '<button class="close" data-do="close" aria-label="Tutup">×</button>' +
    body;
  if (!d.open) d.showModal();
};
export const link = (route, label, cls = "btn") =>
  `<a class="${cls}" href="#${route}">${label}</a>`;
export const btn = (act, label, cls = "btn") =>
  `<button class="${cls}" data-do="${act}">${label}</button>`;
export const bar = (a, b) =>
  `<div class="track"><i style="--p:${Math.min(100, pct(a, b))}%"></i></div>`;
export const heading = (tag, h, p = "") =>
  `<div class="heading"><div class="tag">${tag}</div><h1>${h}</h1>${p ? "<p>" + p + "</p>" : ""}</div>`;
export const empty = (h, t, r = "latihan", cta = "Pilih latihan") =>
  `<div class="panel center"><h3>${h}</h3><p>${t}</p>${link(r, cta)}</div>`;
