import {
  $,
  esc,
  user,
  topics,
  subjects,
  config,
  index,
  data,
  day,
  score,
  statistics,
  link,
  btn,
  bar,
  heading,
  empty,
  pct,
} from "./core.js";
import { saga, icon, objects, scenery, subjectArt } from "./art.js";
import { select, choices, breakdown, title, resume } from "./study.js";
export const steps = [
  ["Tes diagnostik", "latihan/10"],
  ["Pelajari materi", "materi"],
  ["Latihan", "latihan"],
  ["Ulas jawaban", "statistik"],
  ["Tryout", "tryout"],
  ["Tingkatkan", "latihan/5"],
];
const journey = () =>
  `<div class="journey">${steps.map(([n, r], i) => link(r, `<b>0${i + 1}</b>${n}`, "step")).join("")}</div>`;
function cards() {
  return subjects
    .map((name, i) => {
      let list = topics.filter((t) => t.s === i),
        done = user.read.filter((t) => topics[t].s === i).length;
      return `<a href="#subtes/${i}" class="subject c${i}"><span>${i < 4 ? "TPS" : "Literasi"}</span><h3>${name}</h3>${subjectArt(i)}<p>${list.length} topik · ${index.filter((q) => q.subject === i).length} soal</p>${bar(done, list.length)}<small>${done}/${list.length} topik selesai</small><div class="tip">${list.map((t) => t.name).join(" · ")}</div></a>`;
    })
    .join("");
}
export function home() {
  return `<section class="hero">${scenery}<div class="wrap hero-content">
 <div class="copy"><a href="#utbk" class="pill">${icon("cap")} Persiapan UTBK-SNBT 2027</a>
 <h1>Jelajahi Pengetahuan.<br><span>Taklukkan <em>UTBK.<svg viewBox="0 0 218 17" aria-hidden="true"><path d="M3 13Q91 -3 214 8Q217 10 212 11Q98 7 10 17Q3 17 3 13" fill="#ffbc29"/></svg></em></span></h1>
 <p>Belajar lebih terarah, latihan soal berkualitas, dan persiapkan masa depanmu bersama Profesor Saga.</p>
 <div class="row ctas">${link(user.name ? "dasbor" : "mulai", "Mulai Belajar " + icon("arrow"))}${link("tryout", icon("play") + " Coba Tryout", "btn light")}</div></div>
 <div class="scene">${objects}${saga(user.name ? "welcome" : "pointing")}</div></div></section>
 <section class="wrap explore"><div class="row between"><div><div class="tag">${icon("book")} Materi Belajar</div><h2>Jelajahi Subtes</h2></div><div class="row">${link("materi", "Lihat semua " + icon("arrow"), "text all")}${btn("prev", icon("back"), "round")}${btn("next", icon("arrow"), "round")}</div></div>
 <div id="carousel" class="carousel">${cards()}</div></section>
 ${showcase()}<section class="wrap block reveal"><div class="tag">Langkah belajar</div><h2>Dari mana harus mulai?</h2>${journey()}</section>
 <section class="wrap intro reveal">${saga("wave")}<div><h2>Kenalan dengan Profesor Saga</h2><p>“Halo! Aku Profesor Saga. Aku bisa membantumu memilih topik dan menemukan pembahasan dari latihanmu.”</p>${btn("help", "Tanya Profesor " + icon("spark"))} ${btn("pose:0", "Kenali gayaku", "chip")}</div></section>`;
}
const features = ["Materi", "Latihan", "Tryout", "Pembahasan", "Statistik"];
export const showcase = () =>
  `<section class="feature block reveal"><div class="wrap"><div class="tag">Ruang belajar</div><h2>Coba fitur SagaToEdu</h2><div class="tabs">${features.map((n, i) => btn("demo:" + i, n, "chip " + (i ? "" : "on"))).join("")}</div><div id="demo">${demo(0)}</div></div></section>`;
export function demo(i) {
  let st = statistics(),
    h = user.history.at(-1);
  let content = [
    "<h3>Perubahan bertahap</h3><p>Harga naik 10%, lalu turun 10%. Geser nilai awal dan perhatikan hasilnya.</p>" +
      slider(),
    "<h3>Cek pemahaman</h3><p>Harga Rp100.000 naik 10%, lalu turun 10%. Berapa harga akhirnya?</p>" +
      [99000, 100000, 101000]
        .map((n) => btn("quiz:" + n, "Rp" + n.toLocaleString("id-ID"), "chip"))
        .join("") +
      '<p id="verdict" aria-live="polite"></p>',
    "<h3>Orbit Nusantara</h3><p>160 soal · 195 menit. Pilih subtes untuk melihat jumlah soal.</p>" +
      select("Simulasi navigasi", "preview", choices(subjects, false)) +
      '<p id="demoCount">30 soal</p>',
    "<h3>Mengapa hasilnya Rp99.000?</h3><p>Harga naik menjadi Rp110.000. Penurunan 10% kini dihitung dari Rp110.000 sehingga potongannya Rp11.000, lebih besar dari kenaikan semula.</p>",
    "<h3>Aktivitas tujuh hari</h3>" + chart(st),
  ];
  return `<div class="demo-inner"><div>${content[i]}${link(["materi", "latihan", "tryout", h ? "ulas/" + (user.history.length - 1) + "/0" : "latihan", "statistik"][i], "Buka " + features[i] + " →", "text")}</div>${saga(["math", "thinking", "waiting", "talk", "results"][i])}</div>`;
}
const slider = () =>
  '<label>Nilai awal<input type="range" min="10" max="500" step="10" value="100" id="variable"></label><output id="model">100 → 110 → 99</output>';
export const catalog = () =>
  heading(
    "7 subtes · " + topics.length + " topik",
    "Materi Belajar",
    "Pilih subtes untuk melihat topik, contoh, dan latihan.",
  ) +
  '<div class="cards">' +
  cards() +
  "</div>";
export function subject(i) {
  return (
    heading("Materi Belajar", subjects[i]) +
    `<div class="layout reverse"><section class="panel">${topics.map((t, k) => (t.s == i ? link("baca/" + k, `<b>${t.name}</b><span>${user.read.includes(k) ? "✓ Selesai" : index.filter((q) => q.topic === k).length + " soal"} →</span>`, "line between") : "")).join("")}</section><aside class="panel">${subjectArt(i)}${link("latihan/2//" + i, "Latihan subtes")}</aside></div>`
  );
}
const scaleModel = `<div class="scale-model">
 <svg viewBox="0 0 76 36" role="img" aria-label="Perbandingan foto awal dan foto yang diperbesar">
 <path stroke="var(--rule)" d="M0 34H76" stroke-width=".5"/>
 <rect x="12" y="28" width="4" height="6" rx=".35" fill="#ffa72e"/>
 <rect id="scaled" x="38" y="22" width="8" height="12" rx=".35" fill="var(--blue)"/>
 </svg><label>Faktor skala panjang<input id="scale" type="range" min="1" max="5" step=".5" value="2"></label>
 <output id="area">Lebar 8 cm · Tinggi 12 cm · Luas 96 cm²</output></div>`;
const formulas = {
  7: "<mrow><mo>(</mo><mi>f</mi><mo>∘</mo><mi>g</mi><mo>)</mo><mo>(</mo><mi>x</mi><mo>)</mo><mo>=</mo><mi>f</mi><mo>(</mo><mi>g</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo></mrow>",
  8: "<mi>P</mi><mo>(</mo><mi>A</mi><mo>∣</mo><mi>B</mi><mo>)</mo><mo>=</mo><mfrac><mrow><mi>P</mi><mo>(</mo><mi>A</mi><mo>∩</mo><mi>B</mi><mo>)</mo></mrow><mrow><mi>P</mi><mo>(</mo><mi>B</mi><mo>)</mo></mrow></mfrac><mo>,</mo><mi>P</mi><mo>(</mo><mi>B</mi><mo>)</mo><mo>&gt;</mo><mn>0</mn>",
  15: "<mfrac><mtext>Luas baru</mtext><mtext>Luas awal</mtext></mfrac><mo>=</mo><msup><mi>k</mi><mn>2</mn></msup>",
};
export async function lesson(i) {
  let t = topics[i],
    l = (await data("materials/lessons"))[i];
  return (
    link("subtes/" + t.s, "← " + subjects[t.s], "text") +
    heading("Materi", t.name, l.goal + ".") +
    `
 <div class="layout reverse"><article class="panel reader"><b>Prasyarat · ${l.prerequisite}</b><h2>Konsep inti</h2><p>${l.concept}</p>
 <div class="formula">${
   l.diagram.includes(" → ")
     ? l.diagram
         .split(" → ")
         .map((x) => "<span>" + x + "</span>")
         .join(icon("arrow"))
     : formulas[i]
       ? '<math display="block">' + formulas[i] + "</math>"
       : "<span>" + l.diagram + "</span>"
 }</div>
 ${i == 2 ? "<p>Coba kenaikan 10% lalu penurunan 10%.</p>" + slider() : ""}
 ${i == 15 ? scaleModel : ""}<h2>Contoh soal</h2><p>${l.example}</p><details open><summary>Langkah penyelesaian</summary><p>${l.solution}</p></details>
 <h3>Kesalahan umum</h3><p>${l.trap}</p><h3>Ringkasan</h3><p>${l.summary}</p>
 ${btn("read:" + i, user.read.includes(+i) ? "✓ Sudah dibaca" : "Tandai selesai", "btn light")}</article>
 <aside class="panel">${saga([2, 7, 8, 14, 15].includes(+i) ? "math" : "read")}<h3>Strategi Profesor</h3><p>${l.strategy}</p><h3>Uji penguasaan</h3><p>Jawab benar setidaknya 4 dari 5 soal latihan topik ini.</p>${link("latihan/1/" + i + "/" + t.s, "Mulai latihan")}</aside></div>`
  );
}
export function chart(st) {
  const max = Math.max(1, ...st.week.map((d) => d.count));
  return `<div class="chart">${st.week.map((d) => `<button data-do="date:${d.date}" aria-label="${d.date}, ${d.count} soal"><b>${d.count}</b><i style="height:${(d.count / max) * 90 + 3}px"></i>${d.date.slice(8)}</button>`).join("")}</div><small>Soal dijawab per hari · Pilih tanggal untuk riwayat</small>`;
}
export function history(filter = () => true) {
  return (
    user.history
      .map((h, i) =>
        filter(h)
          ? link(
              "hasil/" + i,
              `<span>${title(h)}<small>${h.day} · ${h.rows.length} soal</small></span><b>${score(h.rows).accuracy}% →</b>`,
              "line between",
            )
          : "",
      )
      .reverse()
      .join("") || "<p>Belum ada sesi selesai.</p>"
  );
}
const counts = (st) =>
  `<div class="counts">${[
    [st.done, "Soal dijawab"],
    [st.accuracy, "Akurasi (%)"],
    [st.streak, "Hari beruntun"],
    [st.xp, st.level + " · XP"],
  ]
    .map(
      ([n, t]) =>
        `<div><strong data-count="${n}">${n}</strong><small>${t}</small></div>`,
    )
    .join("")}</div>`;
const goal = (st) =>
  `<div class="row"><div class="ring" style="--angle:${Math.min(360, (st.today / user.goal) * 360)}deg"><b>${st.today}/${user.goal}</b></div><div><h3>Target harian</h3>${link("latihan/9", "Tantangan hari ini →", "text")}</div></div><p>7 hari terakhir · ${st.weekDone}/${user.weekly} soal</p>${bar(st.weekDone, user.weekly)}`;
const countdown = () => {
  const days = Math.round(
    (Date.parse(config.start) - Date.parse(day())) / 86400000,
  );
  return (
    (days > 0
      ? days + " hari menuju"
      : days === 0
        ? "Hari ini"
        : "Telah lewat ·") + " hari pertama UTBK · 20 April 2027"
  );
};
const plans = () =>
  user.plans
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.date >= day())
    .sort((a, b) => a.p.date.localeCompare(b.p.date))
    .map(
      ({ p, i }) =>
        `<div class="row between">${link("baca/" + p.topic, p.date + " · " + topics[p.topic].name, "line")}${btn("remove:" + i, "Hapus", "text")}</div>`,
    )
    .join("") || "<p>Belum ada jadwal mendatang.</p>";
export function dashboard() {
  let st = statistics();
  return `<div class="intro"><div><div class="tag">Dasbor · ${st.level}</div><h1>Halo, ${esc(user.name || "Penjelajah")}!</h1><p>Yuk, ${st.done ? "perkuat" : "mulai dari"} ${st.next.name}.</p>${link("baca/" + st.next.i, "Buka materi →")}<p class="small">${countdown()}</p></div>${saga("welcome")}</div>${counts(st)}
 <div class="duo"><div class="panel">${goal(st)}</div><div class="panel"><h3>Aktivitas mingguan</h3>${chart(st)}</div>
 <div class="panel"><h3>Jadwal belajar</h3>${plans()}${link("jadwal", "Atur jadwal →", "text")}</div>
 <div class="panel"><h3>Progres materi · ${user.read.length}/${topics.length}</h3>${bar(user.read.length, topics.length)}${link("peta", "Peta belajar", "line")}${link("latihan/7", user.saved.length + " soal tersimpan", "line")}${link("pencapaian", "Pencapaian", "line")}</div>
 <div class="panel"><h3>Aktivitas terakhir</h3>${history((h, i) => i >= user.history.length - 4)}</div><div class="panel"><h3>Tryout terakhir</h3>${history((h, i) => i === user.history.findLastIndex((x) => x.exam))}${link("tryout", "Katalog tryout →", "text")}</div></div>`;
}
function trend() {
  const sessions = user.history.slice(-8);
  if (sessions.length < 2) return "<p>Bandingkan akurasi setelah dua sesi.</p>";
  const values = sessions.map((h) => score(h.rows).accuracy);
  const delta = values.at(-1) - values.at(-2);
  const points = values.map((v, i) => [
    12 + (i * 376) / (values.length - 1),
    120 - v,
  ]);
  return `<svg class="trend" viewBox="0 0 400 140" role="img" aria-label="Akurasi dalam persen dari sesi terlama hingga terbaru, ${values.join(", ")}">
 <path d="M0 20H400M0 70H400M0 120H400" stroke="var(--rule)"/>
 <polyline points="${points.map((p) => p.join(",")).join(" ")}" stroke="var(--blue)" fill="none" stroke-width="3"/>
 ${points.map(([x, y], i) => `<a href="#hasil/${user.history.length - sessions.length + i}"><circle cx="${x}" cy="${y}" r="7" fill="var(--blue)"><title>${values[i]}%</title></circle></a>`).join("")}</svg>
 <small>${delta > 0 ? "+" : ""}${delta} poin persentase dari sesi sebelumnya. Komposisi dan tingkat soal dapat berbeda.</small>`;
}
export function stats() {
  let st = statistics(),
    a = st.ordered[0],
    b = st.ordered.at(-1);
  return (
    heading(
      "Statistik",
      "Perkembangan belajar",
      "Akurasi mencakup soal kosong. Penguasaan topik menggunakan jawaban terakhir per soal yang dijawab.",
    ) +
    counts(st) +
    `
 <div class="duo"><div class="panel"><h3>Aktivitas mingguan</h3>${chart(st)}<p>${st.wrong} salah · ${st.empty} kosong · ${st.seconds} detik aktif per soal</p></div>
 <div class="panel"><h3>Rekomendasi Profesor</h3>${a ? `<p>Terkuat · ${b.name} (${b.accuracy}%)</p><p>Perlu perhatian · ${a.name} (${a.accuracy}%)</p>` : "<p>Mulai tes diagnostik untuk mengenali kemampuanmu.</p>"}${link(a ? "latihan/5" : "latihan/10", a ? "Latihan adaptif" : "Tes diagnostik")}${link("latihan/6", "Ulas kesalahan →", "line")}</div>
 <div class="panel"><h3>Akurasi subtes</h3>${breakdown(st.rows) || "<p>Belum ada data.</p>"}<h3>Penguasaan topik</h3>${breakdown(
   [...st.last.values()],
   topics.map((t) => t.name),
   "topic",
 )}</div><div class="panel"><h3>Riwayat akurasi</h3>${trend()}${history()}</div></div>`
  );
}
export function badges() {
  let st = statistics(),
    items = [
      ["Langkah awal", st.done > 0, "Jawab soal pertama"],
      ["Konsisten", st.streak >= 3, "Belajar tiga hari beruntun"],
      ["Penjelajah", user.read.length >= 5, "Baca lima topik"],
      [
        "Penantang",
        user.history.some((h) => h.exam && score(h.rows).done === 160),
        "Jawab semua soal tryout",
      ],
      ...topics.map((t, i) => [
        t.name,
        index.filter((q) => q.topic === i && st.last.get(q.id)?.ok).length >= 4,
        "Benar minimal 4 soal latihan topik",
      ]),
    ];
  return (
    heading(
      st.level + " · " + st.xp + " XP",
      "Pencapaian",
      "4 XP per soal unik dijawab, bonus 6 XP untuk jawaban benar pertama per soal, dan 15 XP per topik dibaca. Naik level tiap 200 XP hingga Master.",
    ) +
    `<div class="panel">${goal(st)}</div><div class="duo">${items.map(([n, ok, d]) => `<details class="badge ${ok ? "earned" : ""}"><summary>${ok ? "★" : "☆"} ${n}</summary><p>${d} · ${ok ? "Tercapai" : "Belum tercapai"}</p></details>`).join("")}</div>`
  );
}
export const planner = () =>
  heading("Jadwal", "Rencana belajar") +
  `<div class="duo"><form class="panel" id="plan"><div class="row between"><h3>Sesi baru</h3>${saga("write-mode")}</div>${select(
    "Topik",
    "topic",
    choices(
      topics.map((t) => t.name),
      false,
    ),
  )}<label>Tanggal<input required name="date" type="date" min="${day()}" value="${day()}"></label><button class="btn">Tambah jadwal</button></form><section class="panel"><h3>Sesi mendatang</h3>${plans()}</section></div>`;
export const roadmap = () =>
  heading("Perjalananmu", "Peta belajar") +
  journey() +
  `<div class="panel">${topics.map((t, i) => link("baca/" + i, (user.read.includes(i) ? "✓ " : "○ ") + t.name, "line")).join("")}</div>`;
export function profile(start) {
  return (
    heading(
      "Profil lokal",
      start ? "Selamat datang!" : "Profil belajar",
      "Progres tersimpan di peramban ini dan tidak otomatis tersinkron ke perangkat lain.",
    ) +
    `<div class="duo"><form id="profile" class="panel"><label>Nama panggilan<input name="name" required pattern=".*\\S.*" maxlength="40" value="${esc(user.name)}"></label>
 <label>Target soal harian<input name="goal" required type="number" min="1" max="1000" value="${user.goal}"></label><label>Target soal 7 hari<input name="weekly" required type="number" min="1" max="1000" value="${user.weekly}"></label><button class="btn">${start ? "Mulai perjalanan" : "Simpan profil"}</button></form><div class="panel">${saga("wave")}<h3>Aku Profesor Saga!</h3><p>Pilih target yang nyaman. Setelah itu, coba tes diagnostik atau pelajari satu topik.</p>${link(start ? "materi" : "pengaturan", start ? "Langsung ke materi →" : "Pengaturan data →", "text")}</div></div>`
  );
}
