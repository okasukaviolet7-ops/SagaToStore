import {
  $,
  esc,
  config,
  user,
  topics,
  subjects,
  levels,
  index,
  data,
  day,
  score,
  statistics,
  go,
  save,
  modal,
  link,
  btn,
  bar,
  heading,
  empty,
  toast,
  validTopic,
  migrate,
  finite,
} from "./core.js";
import { saga, icon, subjectArt } from "./art.js";
export const modes = [
  "Latihan cepat",
  "Per topik",
  "Per subtes",
  "Tantangan tingkat",
  "Campuran",
  "Adaptif",
  "Ulangi kesalahan",
  "Soal tersimpan",
  "Berpacu waktu",
  "Tantangan harian",
  "Tes diagnostik",
];
const filename = (exam) => (exam ? "questions/orbit" : "questions/practice");
const letter = (i) => "ABCD"[i];
export function shuffle(a, seed) {
  let x = seed;
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const r =
      seed === undefined
        ? Math.random()
        : (x = (Math.imul(1664525, x) + 1013904223) >>> 0) / 4294967296;
    const j = Math.floor(r * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function select(label, key, list, value = "") {
  return `<label>${label}<select name="${key}">${list.map(([k, t]) => `<option value="${k}" ${String(value) === String(k) ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
}
export const choices = (a, all = true) => [
  ...(all ? [["", "Semua"]] : []),
  ...a.map((v, i) => [i, v]),
];
let pool = [],
  mode = 0;
export function practice(m = 0, t = "", s = "") {
  mode = modes[m] ? +m : 0;
  let fixed = mode === 9 || mode === 10;
  return (
    heading(
      "Bank Soal",
      modes[mode],
      `${index.length} soal latihan mandiri · ${config.total} soal terpisah untuk tryout`,
    ) +
    `<div class="layout"><aside class="panel menu-list">${modes.map((title, i) => link("latihan/" + i, title, mode === i ? "selected" : "")).join("")}</aside>
 <section class="panel"><h2>Atur sesi</h2><form id="filters">
 ${
   fixed
     ? `<p>${mode === 9 ? "Lima soal pilihan hari ini. Pilihan berubah setiap hari." : "Satu soal dari setiap subtes untuk menentukan arah belajar awal."}</p>`
     : `<div class="fields">
 ${select("Subtes", "subject", choices(subjects, mode !== 2), s)}
 ${select(
   "Topik",
   "topic",
   choices(
     topics.map((x) => x.name),
     mode !== 1,
   ),
   t,
 )}
 ${select("Kompetensi", "competency", [["", "Semua"], ...[...new Set(index.map((x) => x.competency))].map((v) => [v, v])])}
 ${select(
   "Kesulitan",
   "difficulty",
   choices(levels, false)
     .slice(mode === 3 ? 1 : 0)
     .map(([i, x]) => [i || "", x || "Semua"]),
   mode === 3 ? 4 : "",
 )}
 ${select("Jenis soal", "format", [
   ["", "Semua"],
   ["Pilihan tunggal", "Pilihan tunggal"],
 ])}
 ${select("Status", "status", [
   ["", "Semua"],
   ["new", "Belum dijawab"],
   ["done", "Sudah dijawab"],
   ["wrong", "Belum tepat"],
 ])}
 ${select("Penanda", "saved", [
   ["", "Semua"],
   ["yes", "Tersimpan"],
   ["no", "Tidak tersimpan"],
 ])}</div>`
 }
 <div class="fields"><div id="size"></div>${select(
   "Pembahasan",
   "feedback",
   [
     [0, "Setelah sesi"],
     [1, "Setelah tiap soal"],
   ],
   mode === 8 || mode === 10 ? 0 : 1,
 )}</div>
 <div id="available"></div><button class="btn" id="launch">Mulai latihan ${icon("arrow")}</button></form>
 <p class="small">Soal asli SagaToEdu. Tingkat kesulitan berupa estimasi internal. Jawaban yang sudah dibahas terkunci.</p>
 <details id="explorer"><summary>Daftar soal sesuai filter</summary><label>Cari di daftar<input type="search" id="search" placeholder="Kata kunci atau nomor soal"></label><div id="matches"></div></details></section></div>`
  );
}
export function filter(target) {
  let form = $("#filters");
  if (!form) return;
  const topic = form.elements.topic,
    sub = form.elements.subject;
  if (topic) {
    if (target === sub) topic.value = "";
    if (target === topic && topic.value !== "")
      sub.value = topics[topic.value].s;
    for (let o of topic.options)
      o.hidden =
        o.value !== "" &&
        sub.value !== "" &&
        String(topics[o.value].s) !== sub.value;
    if (topic.selectedIndex < 0 || topic.selectedOptions[0].hidden)
      topic.value = [...topic.options].find((o) => !o.hidden).value;
  }
  let f = Object.fromEntries(new FormData(form)),
    st = statistics();
  pool = index.filter((q) => {
    let last = st.last.get(q.id),
      saved = user.saved.includes(q.id);
    return (
      ["subject", "topic", "competency", "format", "difficulty"].every(
        (k) => !f[k] || String(q[k]) === f[k],
      ) &&
      (mode !== 6 || (last && !last.ok)) &&
      (mode !== 7 || saved) &&
      (!f.saved || saved === (f.saved === "yes")) &&
      (!f.status ||
        { done: !!last, new: !last, wrong: last && !last.ok }[f.status])
    );
  });
  if (mode === 9) pool = shuffle(pool, +day().replaceAll("-", "")).slice(0, 5);
  if (mode === 10)
    pool = subjects.map((_, i) => pool.find((q) => q.subject === i));
  const sizes =
    mode === 10 ? [7] : [5, 10, 20, 30, 50].filter((n) => n <= pool.length);
  if (!sizes.length && pool.length) sizes.push(pool.length);
  $("#size").innerHTML = select(
    "Jumlah soal",
    "size",
    sizes.map((n) => [n, n]),
    f.size,
  );
  $("#available").innerHTML =
    `<p>${pool.length ? pool.length + " soal sesuai filter." : "Belum ada soal yang sesuai. Coba ubah filter atau selesaikan latihan lain."} ${mode === 5 ? "Prioritas awal sesuai riwayatmu, mulai dari " + st.next.name + "." : ""} ${mode === 8 ? "Batas waktu mengikuti jumlah estimasi durasi soal." : ""}</p>`;
  $("#launch").disabled = !pool.length;
  explore();
}
export async function explore() {
  const box = $("#matches");
  if (!$("#explorer")?.open) return;
  try {
    const questions = await data("questions/practice");
    const search = $("#search")?.value.trim().toLowerCase() || "";
    const list = pool
      .map((r) => questions.find((q) => r.id === q.id))
      .filter((q) =>
        [q.id, q.prompt, topics[q.topic].name]
          .join(" ")
          .toLowerCase()
          .includes(search),
      );
    box.innerHTML =
      list
        .map(
          (q) => `<div class="item">
  <small>${q.id} · ${topics[q.topic].name} · ${levels[q.difficulty]}</small>
  <p>${esc(q.prompt)}</p><div class="row">
  ${btn("single:" + q.id, "Kerjakan →", "text")}
  ${btn("store:" + q.id, icon("save") + (user.saved.includes(q.id) ? "Tersimpan" : "Simpan"), "chip")}
  ${lastReview(q.id)}
  </div></div>`,
        )
        .join("") || "<p>Tidak ada soal yang cocok.</p>";
  } catch {
    box.textContent =
      "Soal belum dapat dimuat. Buka kembali daftar untuk mencoba lagi.";
  }
}
function lastReview(id) {
  for (let i = user.history.length - 1; i >= 0; i--) {
    const j = user.history[i].rows.findIndex((r) => r.id === id);
    if (j >= 0) return link("ulas/" + i + "/" + j, "Pembahasan", "text");
  }
  return "";
}
export const resume = () =>
  user.active
    ? link(
        "sesi",
        "Lanjutkan sesi · " + user.active.ids.length + " soal " + icon("arrow"),
        "resume",
      )
    : "";
export const tryout = () =>
  heading(
    "Simulasi ujian",
    "Tryout UTBK-SNBT",
    "Simulasi mandiri dengan komposisi subtes SNPMB 2027.",
  ) +
  `
<section class="layout reverse"><div class="panel"><div class="tag">Paket 01</div><h2>Orbit Nusantara</h2><h3>${config.total} soal · ${config.minutes} menit</h3>
${config.sections.map(([name, n], i) => `<div class="line">${subjectArt(i)}<span>${name}</span><b>${n}</b></div>`).join("")}
</div><aside class="panel"><h2>Petunjuk ujian</h2><p>Pilih satu jawaban tiap soal. Kamu bebas berpindah subtes dan menandai soal ragu-ragu. Ini aturan latihan SagaToEdu.</p><p>Waktu terus berjalan saat halaman ditutup. Jawaban disimpan di peramban ini dan dikumpulkan otomatis saat waktu habis atau ketika halaman dibuka kembali.</p><p>Pembahasan tersedia setelah selesai. Akurasi dihitung dari jawaban benar dibagi seluruh soal.</p>${btn("exam", "Mulai tryout " + icon("arrow"))}</aside></section>`;
let bank = [],
  texts = {},
  stamp = 0,
  finishing = false;
async function load(exam) {
  [bank, texts] = await Promise.all([
    data(filename(exam)),
    data("passages/text"),
  ]);
}
const get = (id) => bank.find((q) => q.id === id);
export async function start(exam = false, one) {
  if (user.active) {
    modal(
      "<h2>Ada sesi aktif</h2><p>Selesaikan sesi ini sebelum memulai sesi lain.</p>" +
        link("sesi", "Lanjutkan sesi"),
    );
    return;
  }
  await load(exam);
  let f = $("#filters") ? Object.fromEntries(new FormData($("#filters"))) : {};
  let list = mode === 9 || mode === 10 ? [...pool] : shuffle(pool),
    st = statistics();
  // Interleave subtests in mixed mode so short sessions also cover distinct skills.
  if (mode === 4) {
    const groups = shuffle(
      subjects.map((_, i) => list.filter((q) => q.subject === i)),
    );
    list = Array.from(
      { length: Math.max(...groups.map((g) => g.length)) },
      (_, n) => groups.map((g) => g[n]).filter(Boolean),
    ).flat();
  }
  if (mode === 5)
    list.sort(
      (a, b) =>
        (st.topic[a.topic].done ? st.topic[a.topic].accuracy : 80) -
          (st.topic[b.topic].done ? st.topic[b.topic].accuracy : 80) ||
        Number(st.last.has(a.id)) - Number(st.last.has(b.id)),
    );
  let ids = exam
    ? await data("tryouts/orbit")
    : one
      ? [one]
      : list.slice(0, +f.size).map((q) => q.id);
  if (!ids.length || user.active) return;
  let duration = exam
    ? config.minutes * 60
    : mode === 8
      ? ids.reduce((a, id) => a + get(id).seconds, 0)
      : 0;
  let now = Date.now();
  user.active = {
    exam,
    mode: exam ? 0 : mode,
    ids,
    pos: 0,
    started: now,
    end: duration ? now + duration * 1000 : null,
    instant: !exam && f.feedback === "1",
    answers: {},
    flags: [],
    locked: [],
    times: {},
  };
  save();
  go("sesi");
}
export function account() {
  let a = user.active;
  if (!stamp || !a) return;
  const now = Date.now(),
    id = a.ids[a.pos];
  a.times[id] =
    (a.times[id] || 0) + Math.max(0, Math.min(a.end || now, now) - stamp);
  stamp = now;
}
export function pause() {
  if (stamp) {
    account();
    stamp = 0;
    save();
  }
}
const time = (ms) =>
  [
    Math.floor(ms / 3600000),
    Math.floor(ms / 60000) % 60,
    Math.floor(ms / 1000) % 60,
  ]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
export function tick() {
  const a = user.active;
  if (!a) return;
  const left = a.end ? a.end - Date.now() : Date.now() - a.started;
  if ($("#time")) $("#time").textContent = time(Math.max(0, left));
  if (a.end && left <= 0 && !finishing)
    finish(true).catch(() => toast("Periksa koneksi untuk memuat hasil."));
}
const passage = (q) => {
  const tx = texts[q.passage];
  if (!tx) return "";
  let [body, table] = tx.split("|");
  const diagram = q.visual?.endsWith?.(".svg")
    ? `<img loading="lazy" class="diagram" width="420" height="215" alt="${q.passage === "51" ? "Sketsa lintasan dengan dua ruas lurus dan dua busur" : "Sketsa atap dengan penampang segitiga"}" src="${esc(q.visual)}">`
    : "";
  return `<div class="passage" lang="${q.subject === 5 ? "en" : "id"}">${esc(body)}${diagram}${
    table
      ? `<div class="scroll"><table>${table
          .split(";")
          .map(
            (r, i) =>
              "<tr>" +
              r
                .split(",")
                .map((c) =>
                  i ? "<td>" + esc(c) + "</td>" : "<th>" + esc(c) + "</th>",
                )
                .join("") +
              "</tr>",
          )
          .join("")}</table></div>`
      : ""
  }</div>`;
};
export function explanation(q, c) {
  return `<div class="feedback" role="status"><div class="row">${saga(c == null ? "thinking" : q.answer === c ? "celebrate" : "encourage")}<div><b>${c == null ? "Belum dijawab" : q.answer === c ? "Tepat sekali!" : "Belum tepat. Yuk, kita telaah."}</b><p>Kunci ${letter(q.answer)} · ${esc(q.options[q.answer])}</p></div></div>
 <p>${esc(q.explanation)}</p><details><summary>Mengapa pilihan lain kurang tepat?</summary>${q.rationales.map((r, i) => (i === q.answer ? "" : `<p><b>${letter(i)}.</b> ${esc(r)}</p>`)).join("")}</details>${link("baca/" + q.topic, "Pelajari " + topics[q.topic].name + " →", "text")}</div>`;
}
function options(q, c, reveal, review = false) {
  return `<div class="options" lang="${q.subject === 5 ? "en" : "id"}">${q.options.map((o, i) => `<button data-do="choose:${i}" aria-pressed="${c === i}" ${reveal || review ? "disabled" : ""} class="option ${c === i ? "picked" : ""} ${reveal ? (i === q.answer ? "correct" : i === c ? "wrong" : "") : ""}"><b>${letter(i)}</b><span>${esc(o)}</span></button>`).join("")}</div>`;
}
export async function session() {
  let a = user.active;
  if (!a)
    return empty("Tidak ada sesi aktif", "Mulai latihan atau pilih tryout.");
  await load(a.exam);
  if (user.active !== a) return "";
  const { ids, pos, answers, flags, exam } = a,
    id = ids[pos],
    q = get(id),
    c = answers[id],
    show = a.locked.includes(id),
    done = Object.keys(answers).length;
  if (!document.hidden) stamp = Date.now();
  return `<div class="session-top row between"><a href="#dasbor" class="text">← Simpan & keluar</a><b>${exam ? "Orbit Nusantara" : modes[a.mode]}</b><strong class="time">${icon("clock")} <span id="time">${time(Math.max(0, a.end ? a.end - Date.now() : Date.now() - a.started))}</span></strong></div>
 <div class="layout reverse"><section class="panel"><div class="row between"><b class="tag">Soal ${pos + 1} / ${ids.length}</b><div class="row">
 ${!exam ? btn("bookmark", icon("save") + (user.saved.includes(id) ? "Tersimpan" : "Simpan"), "chip " + (user.saved.includes(id) ? "on" : "")) : ""}
 ${btn("flag", icon("flag") + " Ragu-ragu", "chip " + (flags.includes(id) ? "yellow" : ""))}</div></div><h3>${subjects[q.subject]}</h3>
 ${passage(q)}<p class="prompt" lang="${q.subject === 5 ? "en" : "id"}">${esc(q.prompt)}</p>${options(q, c, show)}
 ${show ? explanation(q, c) : ""}
 <div class="row between controls">${pos ? btn("jump:" + (pos - 1), "← Sebelumnya", "btn light") : "<span></span>"}
 ${a.instant && !show && c != null ? btn("check", "Cek jawaban") : pos < ids.length - 1 ? btn("jump:" + (pos + 1), "Berikutnya →") : btn("end", "Selesai")}</div></section>
 <aside class="panel"><h3>Navigasi soal</h3><p>${done} dari ${ids.length} terjawab</p>${bar(done, ids.length)}
 ${
   exam
     ? select(
         "Pindah subtes",
         "jump",
         subjects.map((s, i) => [
           ids.findIndex((k) => get(k).subject === i),
           s,
         ]),
         ids.findIndex((k) => get(k).subject === q.subject),
       )
     : ""
 }
 <div class="numbers" tabindex="0" aria-label="Nomor soal">${ids.map((k, i) => btn("jump:" + i, i + 1, `num ${i === pos ? "current" : ""} ${answers[k] != null ? "on" : ""} ${flags.includes(k) ? "yellow" : ""}`)).join("")}</div><p class="small">Biru terjawab · Kuning ragu-ragu · Garis tebal soal aktif</p>${btn("end", "Kumpulkan jawaban", "btn light")}</aside></div>`;
}
export async function finish(auto = false) {
  let a = user.active;
  if (!a || finishing) return;
  finishing = true;
  try {
    pause();
    await load(a.exam);
    if (a !== user.active) return;
    const rows = a.ids.map((id) => {
      let q = get(id),
        choice = a.answers[id] ?? null;
      return {
        id,
        choice,
        ok: choice === q.answer,
        subject: q.subject,
        topic: q.topic,
        ms: a.times[id] || 0,
      };
    });
    const before = statistics();
    user.history.push({
      exam: a.exam,
      mode: a.mode,
      day: day(0, Math.min(a.end || Infinity, Date.now())),
      at: Math.min(a.end || Infinity, Date.now()),
      rows,
    });
    user.active = null;
    save();
    $("dialog").close();
    const after = statistics();
    toast(
      auto
        ? "Waktu habis. Jawaban telah dikumpulkan."
        : `Sesi selesai · +${after.xp - before.xp} XP${after.today >= user.goal && before.today < user.goal ? " · Target tercapai!" : ""}`,
    );
    go("hasil/" + (user.history.length - 1));
  } finally {
    finishing = false;
  }
}
export function action(act, arg, redraw) {
  const a = user.active;
  if (!a || finishing) return;
  if (a.end && Date.now() >= a.end) return finish(true);
  const id = a.ids[a.pos];
  account();
  if (act === "end")
    return modal(
      `<h2>Kumpulkan jawaban?</h2><p>${a.ids.length - Object.keys(a.answers).length} soal kosong · ${a.flags.length} ragu-ragu. Setelah dikumpulkan, jawaban terkunci.</p><div class="row">${btn("close", "Kembali", "btn light")}${btn("submit", "Kumpulkan")}</div>`,
    );
  if (act === "submit") return finish();
  if (act === "choose" && !a.locked.includes(id)) a.answers[id] = +arg;
  if (act === "jump" && a.ids[arg]) a.pos = +arg;
  if (act === "flag" || act === "bookmark") {
    let list = act === "flag" ? a.flags : user.saved;
    if (list.includes(id)) list.splice(list.indexOf(id), 1);
    else list.push(id);
  }
  if (act === "check" && a.instant && a.answers[id] != null) a.locked.push(id);
  save();
  redraw(act === "jump", act + ":" + arg);
}
export const title = (h) =>
  h.exam ? "Tryout · Orbit Nusantara" : modes[h.mode];
export function breakdown(rows, names = subjects, key = "subject") {
  return names
    .map((n, i) => {
      const items = rows.filter((r) => r[key] === i),
        s = score(items);
      return items.length
        ? `<div class="metric"><div class="row between"><span>${n}</span><b>${s.correct}/${items.length} · ${s.accuracy}%</b></div>${bar(s.correct, items.length)}</div>`
        : "";
    })
    .join("");
}
export function result(i) {
  const h = user.history[i];
  if (!h)
    return empty(
      "Belum ada hasil",
      "Selesaikan satu sesi untuk melihat hasil.",
    );
  const s = score(h.rows);
  return (
    heading(
      h.day,
      title(h),
      "Akurasi latihan = benar ÷ seluruh soal. Bukan skor resmi atau skor IRT.",
    ) +
    `<div class="layout reverse"><section class="panel"><div class="row">${saga(s.accuracy >= 80 ? "celebrate" : s.done === 0 ? "surprised" : "results")}<div><h2>${s.accuracy}% benar</h2><p>${s.correct} benar · ${s.wrong} salah · ${s.empty} kosong</p><p>Rata-rata aktif ${s.seconds} detik per soal</p></div></div>${breakdown(h.rows)}</section><aside class="panel"><h2>Langkah berikutnya</h2><p>Yuk, perkuat ${statistics().next.name}.</p>${link("ulas/" + i + "/0", "Lihat pembahasan")}${link("latihan/5", "Latihan adaptif", "line")}${link("statistik", "Lihat statistik", "line")}</aside></div>`
  );
}
export async function review(i, j) {
  let h = user.history[i],
    r = h?.rows[j];
  if (!r)
    return empty(
      "Hasil tidak ditemukan",
      "Pilih sesi di statistik.",
      "statistik",
      "Statistik",
    );
  if (h.exam && user.active?.exam)
    return heading(
      "Tryout",
      "Ujian sedang berlangsung",
      "Pembahasan paket ini tersedia lagi setelah ujian selesai.",
    );
  await load(h.exam);
  let q = get(r.id);
  return (
    heading(
      title(h),
      "Pembahasan soal " + (+j + 1),
      "ID " +
        q.id +
        " · " +
        topics[q.topic].name +
        " · " +
        levels[q.difficulty],
    ) +
    `<div class="layout reverse"><section class="panel">${passage(q)}<p class="prompt">${esc(q.prompt)}</p>${options(q, r.choice, true, true)}${explanation(q, r.choice)}
 <div class="row between">${link("hasil/" + i, "Kembali ke hasil", "text")}${h.rows[+j + 1] ? link("ulas/" + i + "/" + (+j + 1), "Berikutnya →") : link("statistik", "Statistik")}</div></section><aside class="panel"><h3>Semua soal</h3><div class="numbers">${h.rows.map((x, k) => link("ulas/" + i + "/" + k, k + 1, "num " + (x.ok ? "correct" : x.choice == null ? "" : "wrong") + (k == j ? " current" : ""))).join("")}</div></aside></div>`
  );
}
export async function validateBackup(input) {
  let x = migrate(input);
  const dict = new Map(
    [...(await data(filename(false))), ...(await data(filename(true)))].map(
      (q) => [q.id, q],
    ),
  );
  const practiceIds = new Set(index.map((q) => q.id)),
    examIds = await data("tryouts/orbit");
  const validIds = (exam, ids) =>
    Array.isArray(ids) &&
    ids.length > 0 &&
    new Set(ids).size === ids.length &&
    (exam === true
      ? ids.join("/") === examIds.join("/") && ids.every((id) => dict.has(id))
      : exam === false && ids.every((id) => practiceIds.has(id)));
  const validChoice = (n) => Number.isInteger(n) && n >= 0 && n < 4;
  const validMode = (n) => Number.isInteger(n) && !!modes[n];
  const date = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    Number.isFinite(Date.parse(d));
  const test = (v) => {
    if (!v) throw Error("backup");
  };
  test(
    typeof x.name === "string" &&
      x.name.length <= 50 &&
      typeof x.dark === "boolean" &&
      [x.goal, x.weekly].every(
        (n) => Number.isInteger(n) && n > 0 && n <= 1000,
      ),
  );
  test(
    [x.read, x.saved, x.plans, x.history].every(Array.isArray) &&
      x.read.every(validTopic) &&
      new Set(x.read).size === x.read.length &&
      x.saved.every((id) => practiceIds.has(id)) &&
      x.plans.every((p) => validTopic(p.topic) && date(p.date)),
  );
  for (const h of x.history) {
    test(
      validMode(h.mode) &&
        date(h.day) &&
        finite(h.at) &&
        validIds(
          h.exam,
          h.rows.map((r) => r.id),
        ),
    );
    for (const r of h.rows) {
      const q = dict.get(r.id);
      test(
        (r.choice === null || validChoice(r.choice)) &&
          r.ok === (r.choice === q.answer) &&
          r.subject === q.subject &&
          r.topic === q.topic &&
          finite(r.ms),
      );
    }
  }
  const a = x.active;
  if (a !== null) {
    test(
      validMode(a.mode) &&
        validIds(a.exam, a.ids) &&
        Number.isInteger(a.pos) &&
        a.ids[a.pos] &&
        finite(a.started) &&
        typeof a.instant === "boolean" &&
        (!a.exam ||
          (!a.instant && a.end === a.started + config.minutes * 60000)) &&
        (a.end === null || finite(a.end)),
    );
    test(
      [a.flags, a.locked].every(
        (l) => Array.isArray(l) && l.every((id) => a.ids.includes(id)),
      ) &&
        (!a.locked.length || a.instant),
    );
    test(
      [a.answers, a.times].every(
        (o) =>
          o &&
          o.constructor === Object &&
          Object.keys(o).every((id) => a.ids.includes(id)),
      ) &&
        Object.values(a.answers).every(validChoice) &&
        Object.values(a.times).every((n) => finite(n)),
    );
  }
  return x;
}
