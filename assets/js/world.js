import {
  $,
  user,
  statistics,
  save,
  go,
  link,
  modal,
  heading,
  esc,
  toast,
  day,
  data,
} from "./core.js";
import { saga, icon } from "./art.js";
import { action, say, plus, select, options, metric, fmt } from "./widgets.js";
import { grade, summary } from "./model.js";
const svg = (d) => `<svg viewBox="0 0 80 80" aria-hidden="true">${d}</svg>`;
const illustrations = [
  svg(
    '<g transform="rotate(-10 40 40)"><rect x="11" y="8" width="45" height="60" rx="7" fill="#2861d5"/><rect x="15" y="6" width="45" height="59" rx="7" fill="#639fff"/><rect x="21" y="12" width="33" height="12" rx="3" fill="#f9ffff"/><path d="M26 34h1m10 0h1m10 0h1M26 45h1m10 0h1m10 0v11M26 56h1m10 0h1" stroke="white" stroke-width="7" stroke-linecap="round"/></g><path d="M45 60l21-32 9 6-21 32-11 7z" fill="#ffb628"/><path d="M63 33l4-6q2-2 5 0l4 3q2 2 0 5l-4 5z" fill="#f37568"/><path d="M43 73l2-13 9 6z" fill="#ffdfad"/>',
  ),
  svg(
    '<g transform="rotate(8 40 40)"><rect x="12" y="10" width="48" height="61" rx="7" fill="#20a78a"/><rect x="18" y="15" width="36" height="50" rx="3" fill="#fff"/><path d="M28 11H44" stroke="#65d6ac" stroke-linecap="round" stroke-width="10"/><path d="M25 29h21M25 37h15M25 45h12M25 53h12" stroke="#9bced3" stroke-width="4" stroke-linecap="round"/></g><circle cx="56" cy="54" r="18" fill="#16b67f"/><path d="M48 54l6 6 10-12" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="5"/>',
  ),
  svg(
    '<g transform="rotate(-10 40 40)"><circle cx="36" cy="43" r="31" fill="#7847d8"/><circle cx="36" cy="41" r="27" fill="#b497ff"/><circle cx="36" cy="41" r="21" fill="white"/><circle cx="36" cy="41" r="15" fill="#9763ef"/><circle cx="36" cy="41" r="8" fill="white"/><path d="M36 41L61 20" stroke="#553797" stroke-width="5" stroke-linecap="round"/><path d="M53 26l-1-11L67 4l-1 10 10 2-14 12z" fill="#ffad2d"/></g>',
  ),
  svg(
    '<path d="M9 33L40 15l31 18v35H9z" fill="#ffa63e"/><path d="M40 4v18" stroke="#964936" stroke-width="3"/><path d="M41 4h18l-4 5 4 5H41" fill="#ff6755"/><path d="M8 34L40 17l32 17Z" fill="#ffcc57" stroke="#e78634" stroke-width="5" stroke-linejoin="round"/><path d="M12 37h56M12 63h56" stroke="#fff3c6" stroke-width="5"/><path d="M19 39v23M33 39v23M47 39v23M61 39v23" stroke="white" stroke-width="7"/><circle cx="40" cy="27" r="4" fill="white"/><path d="M7 68h66" stroke="#cf6236" stroke-width="5" stroke-linecap="round"/>',
  ),
];
const shortcuts = [
  ["rapor", "Kalkulator Rapor", "Hitung rata-rata nilai"],
  ["snbp", "Rasionalisasi SNBP", "Analisis jalur prestasi"],
  ["snbt", "Rasionalisasi SNBT", "Analisis jalur tes"],
  ["kampus", "Eksplorasi Kampus", "Temukan prodi pilihan"],
];
const paper = `<svg viewBox="0 0 95 75" aria-hidden="true"><path d="M6 48Q40 42 52 5L90 14Q78 50 44 66Z" fill="#e6edff" stroke="white" stroke-width="3"/><path d="M54 18l21 5m-25 3l20 5m-27 3l19 5" stroke="#c6d8f9" stroke-width="3"/></svg>`;
export const campusHero = () => `<section class="world">
 <div class="skyLayers" aria-hidden="true"><div class="campusSky"></div><div class="clouds"></div><div class="ridge"></div><div class="building"></div><div class="flagCloth"></div><div class="leaves"></div><div class="lightwash"></div><div class="mist"></div></div>
 <div class="wrap stage"><div class="headline"><a class="season" href="#utbk">${icon("cap")} Persiapan SNPMB 2027</a>
 <h1>Siap Masuk<br><span>Kampus Impian?<svg viewBox="0 0 300 16" aria-hidden="true"><path d="M1 12Q110 -6 298 9Q305 15 298 15Q122 7 3 16Z" fill="#ffbe20"/></svg></span></h1>
 <p>Belajar UTBK, hitung nilai rapor, dan susun strategi SNBP &amp; SNBT bersama Profesor Saga.</p>
 <div class="row ctas">${link(user.name ? "dasbor" : "mulai", "Mulai Belajar " + icon("arrow"))}${link("tryout", icon("play") + " Coba Tryout", "btn light")}</div></div>
 <div class="prof">${saga(user.name ? "welcome" : "pointing")}<div class="hello"><span class="script"><b>Halo! Aku Profesor Saga.</b> Siap mengejar impianmu?</span>${action("listen", icon("audio"), "round")}</div></div>
 <i class="sheet one">${paper}</i><i class="sheet two">${paper}</i></div></section>
 <section class="wrap portals" aria-label="Jalur masuk kampus">${shortcuts.map(([r, h, p], i) => link(r, illustrations[i] + `<span><b>${h}</b><small>${p}</small></span>${icon("arrow")}`, "portal")).join("")}</section>`;
const rooms = {
  materi: 0,
  subtes: 0,
  baca: 0,
  bank: 1,
  latihan: 2,
  tryout: 3,
  rapor: 4,
  snbp: 5,
  snbt: 6,
  kampus: 7,
  prodi: 7,
  universitas: 7,
  statistik: 8,
  dasbor: 8,
  profesor: 9,
  analisis: 5,
  catatan: 9,
  rumus: 1,
  wrapped: 8,
  beasiswa: 7,
  jadwal: 4,
  kartu: 0,
  kesalahan: 2,
  tantangan: 2,
  banding: 7,
  favorit: 7,
};
import { clips } from "./clips.js";
const syn = window.speechSynthesis;
let voices = [],
  utter = null,
  phrase = "",
  player = null;
function loadVoices() {
  const quality = (v) =>
    /natural|neural|premium|enhanced/i.test(v.name)
      ? 2
      : v.localService
        ? 1
        : 0;
  voices = (syn?.getVoices?.() || [])
    .filter((v) => /^id([-_]|$)/i.test(v.lang))
    .sort((a, b) => quality(b) - quality(a));
  const selectVoice = $("#voice");
  if (selectVoice) {
    selectVoice.innerHTML = options(
      [
        ["", "Suara Saga · audio lokal"],
        ...voices.map((v) => [
          v.voiceURI,
          v.name + (v.localService ? " · lokal" : " · perangkat"),
        ]),
      ],
      plus().speech.voice,
    );
    if (!selectVoice.value) selectVoice.value = "";
  }
}
syn?.addEventListener?.("voiceschanged", loadVoices);
function mouth(active) {
  document
    .querySelectorAll(".saga")
    .forEach((x) => x.classList.toggle("speaking", active));
  document.querySelectorAll(".hello button").forEach((b) => {
    b.setAttribute(
      "aria-label",
      active ? "Berhenti" : "Dengarkan Profesor Saga",
    );
    b.innerHTML = active ? "■" : icon("audio");
  });
}
export function stop() {
  if (player) {
    const audio = player;
    player = null;
    audio.pause();
  }
  if (utter) {
    utter = null;
    syn?.cancel?.();
  }
  mouth(false);
}
const pronounce = (t) =>
  t
    .replace(
      /\b(SNBP|SNBT|TKA|UTBK|PTN|S1|D3|D4)\b/g,
      (k) =>
        ({
          SNBP: "es en bé pé",
          SNBT: "es en bé té",
          TKA: "té ka a",
          UTBK: "u té bé ka",
          PTN: "pé té en",
          S1: "es satu",
          D3: "dé tiga",
          D4: "dé empat",
        })[k],
    )
    .replace(/(\d)%/g, "$1 persen");
function speak(text) {
  stop();
  loadVoices();
  const s = plus().speech;
  if (text) phrase = text.trim();
  if (!phrase) return;
  if (s.muted) return toast("Aktifkan suara di Profesor Saga.");
  const chosen = voices.find((v) => v.voiceURI === s.voice);
  const index = clips.indexOf(phrase);
  if (!chosen && index >= 0) {
    const audio = (player = new Audio("./assets/audio/" + index + ".mp3"));
    audio.playbackRate = Math.min(1.75, Math.max(0.5, s.speed));
    audio.volume = Math.min(1, Math.max(0, s.volume));
    audio.onplaying = () => {
      if (player === audio) mouth(true);
    };
    audio.onended = () => {
      if (player === audio) stop();
    };
    audio.play().catch(() => {
      if (player === audio) {
        stop();
        deviceVoice(chosen);
      }
    });
    return;
  }
  deviceVoice(chosen);
}
function deviceVoice(chosen) {
  const s = plus().speech;
  if (!syn || !window.SpeechSynthesisUtterance || !voices.length)
    return toast(
      "Suara Indonesia tidak tersedia untuk teks ini. Baca panduan di layar.",
    );
  const u = (utter = new SpeechSynthesisUtterance(pronounce(phrase)));
  u.lang = "id-ID";
  u.voice = chosen || voices[0];
  u.rate = Math.max(0.5, Math.min(1.75, s.speed * 0.94));
  u.volume = Math.max(0, Math.min(1, s.volume));
  u.onstart = u.onresume = () => {
    if (utter === u) mouth(true);
  };
  u.onpause = () => {
    if (utter === u) mouth(false);
  };
  u.onend = u.onerror = () => {
    if (utter === u) {
      utter = null;
      mouth(false);
    }
  };
  u.onboundary = () => {
    if (utter === u && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      document
        .querySelectorAll(".speaking .mouth")
        .forEach((el) =>
          el.animate([{ scale: "1 .6" }, { scale: "1 1" }], { duration: 145 }),
        );
  };
  syn.speak(u);
}
function controls() {
  const s = plus().speech;
  return `<section class="voice panel"><div class="row between"><h3>Suara Profesor Saga</h3>${action("mute", s.muted ? "Aktifkan suara" : "Bisukan")}</div><div class="row">${action("sample", "Coba suara", "btn")}${action("stop", "Berhenti")}${action("replay", "Putar ulang")}</div>${select("Narator", "voice", [])}<div class="fields">${["speed", "volume"].map((k, i) => `<label>${i ? "Volume" : "Kecepatan"} · <output>${Math.round(100 * s[k])}%</output><input id="${k}" type="range" min="${i ? 0 : 0.5}" max="${i ? 1 : 1.75}" step=".05" value="${Number(s[k])}"></label>`).join("")}</div><small>Audio Saga membacakan salam dan panduan umum. Teks lainnya memakai suara Indonesia yang tersedia di perangkat. Beberapa suara perangkat dapat memakai jaringan.</small></section>`;
}
function message() {
  const page = location.hash.slice(1).split("/")[0],
    st = statistics();
  if ($(".feedback > p")) return $(".feedback > p").innerText;
  if (page === "rapor")
    return "Nilai kosong tidak dihitung. Rerata tiap semester memberi bobot sama pada setiap semester terisi. Periksa tren di laporanmu.";
  if (page === "snbp")
    return "Pastikan kamu eligible dan memiliki nilai TKA lengkap. Jika memilih dua prodi, minimal satu PTN harus berada di provinsi sekolahmu.";
  if (page === "snbt")
    return "Cek kombinasi S1, D4, dan D3. Jika memilih empat prodi, sertakan satu atau dua S1 dan minimal satu D3.";
  if (["prodi", "kampus", "analisis", "banding"].includes(page))
    return "Peminat per kursi membandingkan jumlah peminat dengan kapasitas pada tahun yang sama. Lihat alternatif sejenis di bawah analisis. Angka ini tidak menentukan peluang pribadimu.";
  if (page === "hasil")
    return "Akurasi membagi jawaban benar dengan semua soal, termasuk yang kosong. Periksa pembahasan sebelum mengulang.";
  return st.done
    ? "Coba perkuat " + st.next.name + " lewat materi dan latihan adaptif."
    : "Halo! Aku Profesor Saga. Mulai dengan tes diagnostik untuk menemukan topik yang perlu diperkuat.";
}
export function assistant(dialog = false) {
  const last = user.history.length - 1,
    st = statistics();
  return (
    (dialog
      ? "<h2>Profesor Saga</h2>"
      : heading("Saga Personal Workspace", "Profesor Saga")) +
    say(esc(message()), "idle") +
    controls() +
    `<p>Panduan berbasis aturan dan riwayat belajar di perangkat ini.</p>${link("baca/" + st.next.i, "Materi · " + st.next.name, "line")}${link(st.done ? "latihan/5" : "latihan/10", st.done ? "Latihan adaptif" : "Tes diagnostik", "line")}${last >= 0 ? link("ulas/" + last + "/0", "Pembahasan terakhir", "line") : ""}${shortcuts.map(([r, t]) => link(r, t, "line")).join("")}${link("faq", "Pertanyaan umum", "line")}`
  );
}
export function help() {
  modal(assistant(true));
  loadVoices();
}
export function decorate(page) {
  const h = $("main .heading");
  if (h && rooms[page] != null) {
    h.classList.add("room");
    h.style.setProperty(
      "--room",
      'url("../backgrounds/layers/room' + rooms[page] + '.webp")',
    );
  }
  phrase = "";
  if (page === "profesor") loadVoices();
  document
    .querySelectorAll(".hello button")
    .forEach((b) => b.setAttribute("aria-label", "Dengarkan Profesor Saga"));
  if ($(".feedback"))
    $(".feedback").insertAdjacentHTML(
      "beforeend",
      `<div class="row">${action("readanswer", "Dengarkan pembahasan")}${action("stop", "Berhenti")}${action("report", "Laporkan soal")}</div>`,
    );
}
export function speechAction(a, el) {
  if (a === "sample") speak(clips[0]);
  if (a === "stop") stop();
  if (a === "listen" || a === "readanswer") {
    if (el.closest(".hello") && (utter || player)) {
      stop();
      return;
    }
    const text =
      a === "readanswer"
        ? $(".feedback > p").innerText
        : el.parentElement.querySelector(".script").textContent;
    speak(text);
  }
  if (a === "replay") speak(phrase || $(".script")?.textContent);
  if (a === "mute") {
    stop();
    let s = plus().speech;
    s.muted = !s.muted;
    el.textContent = s.muted ? "Aktifkan suara" : "Bisukan";
    save();
  }
}
document.addEventListener("input", (e) => {
  const t = e.target;
  if (["speed", "voice", "volume"].includes(t.id)) {
    if (t.id === "voice") stop();
    else {
      t.parentElement.querySelector("output").textContent =
        Math.round(+t.value * 100) + "%";
      if (player)
        player[t.id === "speed" ? "playbackRate" : "volume"] = +t.value;
    }
    plus().speech[t.id] = t.id === "voice" ? t.value : +t.value;
    save();
  }
});
addEventListener(
  "pointermove",
  (e) => {
    if (
      e.pointerType !== "mouse" ||
      !$(".world") ||
      document.body.classList.contains("simple") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    $(".world").style.setProperty(
      "--wind",
      (e.clientX / innerWidth - 0.5) * 10 + "px",
    );
  },
  { passive: true },
);
export async function dashboardPlus() {
  const { grades, favorite, recent } = plus(),
    g = summary(grades),
    r = await data("admissions/rules");
  const exam = user.history.findLastIndex((h) => h.exam);
  return `<section class="panel"><h2>Persiapan seleksi</h2><div class="metrics">${metric("Rerata rapor", fmt(g.avg), link("rapor", "Edit rapor", "text"))}${metric("Entri TKA", grades.tka.filter((r) => r.name?.trim() && Number.isFinite(grade(r.value, 100))).length, link("rapor/5", "Periksa", "text"))}${metric("Kampus & prodi", favorite.length, link("favorit", "Lihat favorit", "text"))}${metric("Tryout terakhir", exam < 0 ? "—" : user.history[exam].day, link(exam < 0 ? "tryout" : "hasil/" + exam, "Buka", "text"))}</div>
 ${["snbp", "snbt"].map((k, i) => link(k, k.toUpperCase() + " · " + esc(recent[k] || "Mulai analisis"), "line")).join("")}
 <h3>Agenda SNPMB 2027</h3>${
   r.dates
     .filter((x) => (x[2] || x[1]) >= day())
     .sort((a, b) => a[1].localeCompare(b[1]))
     .slice(0, 4)
     .map(
       ([t, a, b]) =>
         `<div class="line between">${t}<small>${a} ${b ? " – " + b : ""}</small></div>`,
     )
     .join("") || "Belum ada agenda berikutnya."
 }${link("utbk", "Lihat rujukan resmi", "text")}</section>`;
}
