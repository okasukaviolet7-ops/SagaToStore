import {
  $,
  user,
  config,
  topics,
  data,
  statistics,
  day,
  esc,
  go,
  save,
  replace,
  fresh,
  toast,
  modal,
  link,
  btn,
  heading,
} from "./core.js";
import { logo, saga, icon } from "./art.js";
import * as pages from "./pages.js";
import * as study from "./study.js";
import * as world from "./world.js";
import { admission, admissionAction, displayDirectory } from "./admission.js";
import { rapor, gradeAction } from "./rapor.js";
import { toolsPage, toolsAction } from "./extras.js";
const explore = {
  kampus: "Eksplorasi Kampus",
  favorit: "Tersimpan",
  banding: "Bandingkan prodi",
  beasiswa: "Saga Scholarship",
  sumber: "Sumber data",
};
const learn = {
  materi: "Materi",
  bank: "Bank Soal",
  latihan: "Latihan",
  tryout: "Tryout",
  catatan: "Saga Notes",
  kartu: "Saga Flashcards",
  rumus: "Saga Formula",
  "latihan/10": "Saga Diagnostic",
  ulangan: "Saga Smart Review",
  kesalahan: "Saga Error Book",
  tantangan: "Saga Challenge",
  jadwal: "Saga Study Planner",
};
const plan = {
  rapor: "Kalkulator Rapor",
  snbp: "Rasionalisasi SNBP",
  snbt: "Rasionalisasi SNBT",
};
const extra = {
  ...explore,
  ...learn,
  ...plan,
  wrapped: "Saga Wrapped",
  profesor: "Profesor Saga",
  analisis: "Analisis",
  prodi: "Program studi",
  universitas: "Kampus",
};
const nav = {
  beranda: "Beranda",
  materi: "Materi",
  bank: "Bank Soal",
  latihan: "Latihan",
  tryout: "Tryout",
  statistik: "Statistik",
};
const student = {
  dasbor: "Dasbor",
  peta: "Peta belajar",
  wrapped: "Saga Wrapped",
  profesor: "Profesor Saga",
  jadwal: "Jadwal",
  pencapaian: "Pencapaian",
  profil: "Profil",
  pengaturan: "Pengaturan",
};
const info = {
  tentang: "Tentang",
  fitur: "Fitur",
  utbk: "UTBK-SNBT",
  faq: "FAQ",
  kontak: "Kontak",
  privasi: "Privasi",
  syarat: "Syarat penggunaan",
};
const faq = `<details><summary>Bagaimana memulai?</summary><p>Pilih Materi untuk membaca atau kerjakan tes diagnostik lewat Bank Soal. Hasil membantu menentukan topik berikutnya.</p></details>
<details><summary>Bagaimana cara melihat pembahasan?</summary><p>Buka Statistik, pilih sesi, lalu pilih Lihat pembahasan. Dalam latihan, pilih umpan balik setelah tiap soal untuk mengecek langsung.</p></details>
<details><summary>Apakah perlu akun?</summary><p>Tidak. Ekspor cadangan di Pengaturan sebelum berpindah perangkat, domain, atau menghapus data peramban.</p></details>
<details><summary>Bagaimana jika waktu habis?</summary><p>Jawaban yang tersimpan dikumpulkan otomatis, termasuk saat kamu kembali setelah batas waktu.</p></details>`;
const details = {
  tentang:
    "SagaToEdu mendampingi persiapan UTBK bagi pelajar SMA, SMK, MA, dan lulusan yang ingin berlatih mandiri. Mulai dari sebuah konsep, uji dengan soal, lalu baca alasan di balik setiap pilihan. Materi dan soal dibuat khusus untuk latihan dengan bantuan model bahasa. Belum ditinjau oleh penelaah akademik manusia.",
  utbk: `Dokumen Informasi SNPMB 2027 halaman 23 dan 25 mencantumkan 160 soal selama 195 menit, dengan pelaksanaan 20–29 April 2027. Periksa kartu peserta untuk jadwal pribadimu.${config.sections.map(([s, n], i) => '<div class="line between">' + s + "<b>" + n + " soal</b></div>" + (i === 0 ? "<small>Induktif, deduktif, dan kuantitatif masing-masing 10 soal.</small>" : "")).join("")}<p>Pilihan tunggal, perpindahan bebas, dan pewaktu gabungan merupakan pengaturan latihan internal. Alokasi waktu per subtes dan format respons 2027 belum terkonfirmasi di sumber yang kami periksa.</p><a class="text" href="${config.source}">Informasi SNPMB 2027 (PDF) ↗</a> · <a class="text" href="https://snpmb.id/">Portal SNPMB ↗</a>`,
  faq,
  kontak:
    'Kontak pengelola belum dicantumkan. Untuk mencatat koreksi, buat laporan yang bisa kamu salin dan bagikan kepada pengelola secara mandiri. Jangan sertakan data pribadi.<label>Nomor soal dan catatan<textarea id="note" rows="5"></textarea></label>' +
    btn("copy", "Salin laporan"),
  privasi:
    "Rapor, TKA, catatan, pilihan kampus, nama panggilan, preferensi, jadwal, jawaban, dan riwayat disimpan di perangkat melalui localStorage dan IndexedDB. Tidak ada sinkronisasi akun. Fitur suara opsional dapat memakai layanan jaringan milik perangkat untuk memproses teks saat diputar. Penyedia hosting dapat mencatat permintaan halaman. Berkas ekspor memuat data pribadi dan riwayat. Simpan dengan aman. Kamu bisa menghapus data lewat Pengaturan.",
  syarat:
    "Gunakan untuk belajar mandiri. Soal latihan dan pembahasannya dapat mengandung kekeliruan. Nilai latihan tidak memprediksi kelulusan dan bukan skor resmi. Periksa aturan serta jadwal terbaru di SNPMB. Gunakan satu tab selama sesi agar penyimpanan konsisten.",
  pengaturan: `<p>Data hanya ada di peramban ini. Cadangkan sebelum berpindah perangkat. Pemulihan menggantikan seluruh progres lokal.</p><div class="row">${btn("theme", "Ganti tema", "btn light")}${btn("export", "Ekspor data")}</div><label>Pulihkan cadangan JSON<input type="file" id="backup" accept=".json"></label>${btn("reset", "Hapus data lokal", "btn danger")}`,
};
const routes = {
  ...Object.fromEntries(
    Object.keys(extra).map((r) => [
      r,
      (...args) =>
        [
          "snbp",
          "snbt",
          "kampus",
          "analisis",
          "favorit",
          "banding",
          "sumber",
          "universitas",
          "prodi",
        ].includes(r)
          ? admission(r, ...args)
          : toolsPage(r, ...args),
    ]),
  ),
  rapor,
  profesor: () => world.assistant(),
  bank: study.practice,
  beranda: pages.home,
  materi: pages.catalog,
  subtes: pages.subject,
  baca: pages.lesson,
  latihan: study.practice,
  tryout: study.tryout,
  sesi: study.session,
  hasil: study.result,
  ulas: study.review,
  dasbor: async () => pages.dashboard() + (await world.dashboardPlus()),
  peta: pages.roadmap,
  jadwal: pages.planner,
  pencapaian: pages.badges,
  profil: () => pages.profile(false),
  mulai: () => pages.profile(true),
  statistik: pages.stats,
  fitur: pages.showcase,
};
const all = {
  ...extra,
  ...nav,
  ...student,
  ...info,
  mulai: "Mulai belajar",
  subtes: "Subtes",
  baca: "Materi",
  sesi: "Sesi",
  hasil: "Hasil",
  ulas: "Pembahasan",
};
const main = $("main"),
  dialog = $("dialog");
let page,
  version = 0,
  backup,
  playing = false;
function links(group) {
  return Object.entries(group)
    .map(([k, n]) => link(k, n, k === page ? "active" : ""))
    .join("");
}
function themeIcon() {
  return btn("theme", icon(user.dark ? "sun" : "moon"), "theme");
}
function menu(title, group) {
  return `<details class="drop" name="navigation"><summary class="${Object.hasOwn(group, page) ? "active" : ""}">${title}${icon("down")}</summary><div>${links(group)}</div></details>`;
}
function shell() {
  $("#dock").innerHTML = `<div class="bottom">${[
    ["beranda", "Beranda", "home"],
    ["materi", "Belajar", "book"],
    ["snbp", "Seleksi", "chart"],
    ["kampus", "Kampus", "campus"],
    ["profil", "Profil", "user"],
  ]
    .map(([r, t, i]) => link(r, icon(i) + t, r === page ? "active" : ""))
    .join(
      "",
    )}</div>${page !== "beranda" && page !== "profesor" ? `<button data-do="help" class="floatHelp" aria-label="Profesor Saga">${"<img src='./assets/mascot/app192.png' alt='' width='54' height='54'>"}</button>` : ""}`;

  $("header").innerHTML =
    `<div class="wrap row between">${logo}<nav>${links({ beranda: "Beranda" })}${menu("Belajar", learn)}${menu("Rasionalisasi", plan)}${menu("Kampus", explore)}${links({ statistik: "Statistik" })}<div class="mobile">${links(student)}</div></nav><div class="row nav-right">${themeIcon()}${link(user.name ? "dasbor" : "mulai", user.name ? "Dasbor" : "Mulai Belajar", "btn")}${btn("menu", icon("menu"), "mobile menu")}</div></div>`;
  if (matchMedia("(max-width:960px)").matches)
    document.querySelectorAll("nav .drop").forEach((x) => {
      x.removeAttribute("name");
      x.open = true;
    });
  $(".theme").setAttribute("aria-label", "Ganti tema");
  $(".menu").setAttribute("aria-label", "Menu");
  $("footer").innerHTML =
    `<div class="wrap"><div class="foot"><div>${logo}<p>Explore Knowledge, Unlock Your Potential.</p>${btn("help", "Tanya Profesor Saga", "text")}</div><div>${links(nav)}${links(plan)}${links(explore)}</div><div>${links(student)}</div><div>${links(info)}</div></div><p class="small">SagaToEdu adalah platform persiapan independen tanpa afiliasi dengan SNPMB. Semua soal merupakan latihan asli SagaToEdu, bukan soal resmi SNPMB.</p></div>`;
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2)
  document.body.classList.add("simple");
const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      observer.unobserve(e.target);
    }
  }),
);
async function render(top = true, focus = "") {
  const rev = ++version;
  world.stop();
  study.pause();
  let [r, ...args] = (location.hash.slice(1) || "beranda").split("/");
  page = Object.hasOwn(all, r) ? r : "beranda";
  if (
    !args.every((a) => /^\d{0,8}$/.test(a)) ||
    (page === "baca" && !topics[args[0]]) ||
    (page === "subtes" && !config.sections[args[0]])
  )
    page = "materi";
  dialog.close();
  const session = page === "sesi";
  document.body.classList.toggle("testing", session);
  if (!session) shell();
  if (
    ["snbp", "snbt", "kampus", "analisis", "prodi", "universitas"].includes(
      page,
    ) &&
    top
  )
    main.innerHTML =
      '<div class="wrap skeleton" role="status">Memuat data…</div>';
  document.title = all[page] + " · SagaToEdu — UTBK-SNBT 2027";
  let html;
  try {
    html = routes[page]
      ? await routes[page](...args)
      : heading("SagaToEdu", info[page]) +
        '<article class="panel reader">' +
        details[page] +
        "</article>";
  } catch (e) {
    if (navigator.onLine) console.error(e);
    html =
      (navigator.onLine
        ? "<h2>Halaman tidak dapat dimuat.</h2>"
        : "<h2>Belum tersedia luring</h2><p>Buka halaman ini saat terhubung agar tersimpan untuk nanti.</p>" +
          link("rapor", "Kalkulator Rapor")) + btn("retry", "Coba lagi");
  }
  if (rev !== version) return;
  const full = ["beranda", "fitur"].includes(page);
  let sub = Object.hasOwn(student, page) || page === "statistik";
  main.innerHTML =
    (session ? "" : study.resume()) +
    (full
      ? html
      : `<div class="wrap content">${sub ? '<div class="tabs sub">' + links(student) + "</div>" : ""}${html}</div>`);
  if (!session || $(".feedback")) world.decorate(page);
  displayDirectory();
  if (top) {
    scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  if (!session && !reduced.matches)
    main.animate(
      [
        { opacity: 0.35, transform: "translateY(5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260 },
    );
  if (focus)
    document
      .querySelector('[data-do="' + focus.replace(/:undefined$/, "") + '"]')
      ?.focus({ preventScroll: true });
  if (page === "latihan" || page === "bank") {
    study.filter();
    $("#explorer").addEventListener("toggle", study.explore);
    if (page === "bank") {
      document.querySelector("main h1").textContent = "Bank Soal";
      $("#explorer").open = true;
      study.explore();
    }
  }
  if (focus === "check:undefined")
    $(".feedback")?.scrollIntoView({ block: "nearest" });
  if (session)
    document.querySelectorAll(".num").forEach((b) => {
      b.setAttribute(
        "aria-label",
        "Soal " +
          b.textContent +
          (b.classList.contains("on") ? ", sudah dijawab" : ", belum dijawab") +
          (b.classList.contains("yellow") ? ", ragu-ragu" : ""),
      );
      if (b.classList.contains("current"))
        b.setAttribute("aria-current", "step");
    });
  const current = $(".numbers .current");
  if (current) current.parentElement.scrollTop = current.offsetTop - 65;
  if ($(".menu-list .selected"))
    $(".menu-list").scrollLeft = $(".menu-list .selected").offsetLeft - 35;
  if ($(".sub .active"))
    $(".sub").scrollLeft = $(".sub .active").offsetLeft - 35;
  if (page === "beranda" && $(".explore")) {
    $(".explore .round").setAttribute("aria-label", "Subtes sebelumnya");
    $('[data-do="next"]').setAttribute("aria-label", "Subtes berikutnya");
  }
  observer.disconnect();
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  document.querySelectorAll("[data-count]").forEach((el) => {
    let n = +el.dataset.count,
      t = performance.now();
    function step(now) {
      let p = Math.min(1, Math.max(0, (now - t) / 650));
      el.textContent = Math.round(n * p);
      if (p < 1) requestAnimationFrame(step);
    }
    if (!reduced.matches) requestAnimationFrame(step);
  });
  study.tick();
}
const states = [
  ["idle", "Halo! Aku Profesor Saga."],
  ["wave", "Selamat datang di ruang belajar!"],
  ["blink", "Istirahatkan matamu sesekali."],
  ["talk", "Aku bisa membantu memilih materi."],
  ["thinking", "Coba uraikan dulu apa yang ditanyakan."],
  ["read", "Temukan kalimat pendukung di bacaan."],
  ["write-mode", "Catat langkah yang paling sulit."],
  ["math", "Periksa satuan dan batas nilai."],
  ["celebrate", "Rayakan kemajuan sekecil apa pun!"],
  ["encourage", "Salah tidak apa-apa. Coba lagi pelan-pelan."],
  ["surprised", "Ada informasi yang terlewat?"],
  ["confused", "Masih bingung? Yuk, baca pembahasan."],
  ["waiting", "Ambil waktu untuk meninjau jawaban."],
  ["results", "Lihat akurasi setiap subtes di Statistik."],
  ["pointing", "Gunakan Bank Soal untuk latihan."],
  ["welcome", "Selamat belajar kembali!"],
  ["breathing", "Yuk, tarik napas sebentar."],
  ["walking", "Ikuti langkah belajar di peta."],
  ["looking", "Perhatikan satuan pada grafik."],
  ["grades", "Cek perubahan nilai per semester."],
  ["analyze", "Bandingkan data dari tahun yang sama."],
];
function pose(i) {
  let [state, message] = states[i];
  modal(
    `<div class="pose">${saga(state)}<h3>${message}</h3><div class="row between">${btn("pose:" + ((i + states.length - 1) % states.length), "← Kembali", "chip")}<b>${i + 1}/${states.length}</b>${btn("pose:" + ((i + 1) % states.length), "Lanjut →", "chip")}</div></div>`,
  );
}
matchMedia("(max-width:960px)").addEventListener("change", () => {
  if (page !== "sesi") shell();
});
document.addEventListener("refreshview", () => render(false));
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-v]");
  if (
    !matchMedia("(max-width:960px)").matches &&
    (e.target.closest("nav a") || !e.target.closest("nav"))
  )
    document.querySelectorAll("nav details").forEach((x) => (x.open = false));
  if (!el) return;
  const [a, k, id] = el.dataset.v.split(":");
  if (a === "print") return window.print();
  gradeAction(a, k);
  admissionAction(a, k, id, el);
  world.speechAction(a, el);
  toolsAction(a, k, id, el);
});
dialog.addEventListener("close", world.stop);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape")
    document.querySelectorAll("nav details").forEach((x) => (x.open = false));
  if (e.key === "Escape" && $("nav.open")) {
    $("nav").classList.remove("open");
    $(".menu").setAttribute("aria-expanded", "false");
    $(".menu").focus();
  }
});
document.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-do]"),
    a = e.target.closest("a");
  if (a) {
    if (a.classList.contains("skip")) {
      e.preventDefault();
      main.focus();
      return;
    }
    dialog.close();
    if (a.getAttribute("href") === location.hash) {
      e.preventDefault();
      render();
    }
    return;
  }
  if (!el) return;
  const [act, arg] = el.dataset.do.split(":");
  try {
    switch (act) {
      case "close":
        dialog.close();
        break;
      case "menu":
        document.querySelectorAll("nav .drop").forEach((x) => {
          x.removeAttribute("name");
          x.open = true;
        });
        $("nav").classList.toggle("open");
        el.setAttribute("aria-expanded", $("nav").classList.contains("open"));
        break;
      case "theme":
        user.dark = !user.dark;
        save();
        $(".theme").innerHTML = icon(user.dark ? "sun" : "moon");
        break;
      case "help":
        world.help();
        break;
      case "store": {
        const pos = user.saved.indexOf(arg);
        if (pos === -1) user.saved.push(arg);
        else user.saved.splice(pos, 1);
        save();
        study.filter();
        toast(pos === -1 ? "Soal tersimpan" : "Penanda dihapus");
        break;
      }
      case "pose":
        pose(+arg);
        break;
      case "prev":
      case "next": {
        let c = $("#carousel"),
          dx = ($(".subject").offsetWidth + 20) * (act === "prev" ? -1 : 1);
        let edge = c.scrollWidth - c.clientWidth;
        c.scrollTo({
          left:
            dx < 0 && c.scrollLeft < 3
              ? edge
              : dx > 0 && c.scrollLeft >= edge - 3
                ? 0
                : c.scrollLeft + dx,
          behavior: reduced.matches ? "instant" : "smooth",
        });
        break;
      }
      case "demo":
        document
          .querySelectorAll(".tabs .chip")
          .forEach((b) => b.classList.toggle("on", b === el));
        $("#demo").innerHTML = pages.demo(+arg);
        break;
      case "quiz":
        $("#verdict").textContent =
          arg === "99000"
            ? "Tepat! Potongan dihitung dari Rp110.000."
            : "Coba hitung 90% dari Rp110.000.";
        $("#demo .saga").outerHTML = saga(
          arg === "99000" ? "celebrate" : "confused",
        );
        break;
      case "read":
        if (!user.read.includes(+arg)) {
          user.read.push(+arg);
          save();
          toast("Materi selesai · +15 XP");
          render(false);
        } else toast("Materi ini sudah selesai.");
        break;
      case "date":
        modal("<h2>" + arg + "</h2>" + pages.history((h) => h.day === arg));
        break;
      case "remove":
        user.plans.splice(+arg, 1);
        save();
        render(false);
        break;
      case "exam":
        modal(
          "<h2>Mulai Orbit Nusantara?</h2><p>Siapkan waktu 195 menit. Pewaktu tidak bisa dijeda. Gunakan satu tab selama ujian.</p>" +
            btn("begin", "Ya, mulai ujian"),
        );
        break;
      case "begin":
      case "single":
        await study.start(act === "begin", arg);
        break;
      case "export": {
        const url = URL.createObjectURL(
          new Blob([JSON.stringify(user)], { type: "application/json" }),
        );
        let l = document.createElement("a");
        l.href = url;
        l.download = "SagaToEdu-" + day() + ".json";
        l.click();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        break;
      }
      case "reset":
        modal(
          "<h2>Hapus seluruh data?</h2><p>Riwayat, sesi, dan profil akan hilang dari peramban ini.</p>" +
            btn("erase", "Ya, hapus semua", "btn danger"),
        );
        break;
      case "erase":
      case "restore":
        replace(act === "erase" ? fresh() : backup);
        go("dasbor");
        break;
      case "retry":
        render();
        break;
      case "copy":
        if (!$("#note").value.trim()) toast("Tulis catatan terlebih dahulu.");
        else {
          await navigator.clipboard.writeText(
            "SagaToEdu · " + $("#note").value,
          );
          toast("Laporan disalin");
        }
        break;
      default:
        await study.action(act, arg, render);
    }
  } catch (err) {
    toast("Tindakan gagal. Coba lagi atau periksa izin peramban.");
    console.error(err);
  }
});
document.addEventListener("submit", async (e) => {
  e.preventDefault();
  let f = Object.fromEntries(new FormData(e.target));
  if (e.target.id === "filters") {
    try {
      await study.start();
    } catch {
      toast("Gagal memuat soal. Silakan coba lagi.");
    }
    return;
  }
  if (e.target.id === "profile") {
    Object.assign(user, {
      name: f.name.trim(),
      goal: +f.goal,
      weekly: +f.weekly,
    });
    save();
    go("dasbor");
  }
  if (e.target.id === "plan") {
    user.plans.push({ topic: +f.topic, date: f.date });
    save();
    render(false);
    toast("Jadwal disimpan");
  }
});
document.addEventListener("change", async (e) => {
  const t = e.target;
  if (t.closest("#filters")) study.filter(t);
  if (t.name === "jump") study.action("jump", t.value, render);
  if (t.name === "preview")
    $("#demoCount").textContent = config.sections[t.value][1] + " soal";
  if (t.id === "backup" && t.files.length) {
    try {
      backup = await study.validateBackup(JSON.parse(await t.files[0].text()));
      modal(
        "<h2>Ganti data lokal?</h2><p>Cadangan memuat " +
          backup.history.length +
          " sesi selesai.</p>" +
          btn("restore", "Pulihkan sekarang"),
      );
    } catch {
      toast("Format atau versi cadangan tidak sesuai.");
    }
    t.value = "";
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "search") study.explore();
  if (e.target.id === "scale") {
    let k = +e.target.value;
    $("#scaled").setAttribute("width", 4 * k);
    $("#scaled").setAttribute("height", 6 * k);
    $("#scaled").setAttribute("y", 34 - 6 * k);
    $("#area").textContent =
      "Lebar " +
      4 * k +
      " cm · Tinggi " +
      6 * k +
      " cm · Luas " +
      24 * k * k +
      " cm²";
  }
  if (e.target.id === "variable") {
    let n = +e.target.value;
    $("#model").textContent = [n, n * 1.1, n * 0.99]
      .map((x) => x.toLocaleString("id-ID"))
      .join(" → ");
  }
});
document.addEventListener("pointermove", (e) => {
  if (reduced.matches || e.pointerType !== "mouse" || page !== "beranda")
    return;
  let b = e.target.closest(".ctas .btn");
  if (!b) return;
  let box = b.getBoundingClientRect();
  b.style.translate =
    (e.clientX - box.left - box.width / 2) * 0.04 +
    "px " +
    (e.clientY - box.top - box.height / 2) * 0.1 +
    "px";
  b.onpointerleave = () => (b.style.translate = "");
});
addEventListener(
  "scroll",
  () => {
    if (page === "beranda" && !reduced.matches && !playing && scrollY < 850) {
      playing = true;
      requestAnimationFrame(() => {
        main.style.setProperty("--parallax", scrollY * 0.13 + "px");
        playing = false;
      });
    }
  },
  { passive: true },
);
addEventListener("hashchange", () => render());
addEventListener("pagehide", study.pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) study.pause();
  else {
    study.tick();
    if (page === "sesi") render(false);
  }
});
setInterval(study.tick, 500);
render();

function network() {
  $("#offline").textContent = navigator.onLine
    ? ""
    : "Luring · data seleksi dari salinan 18 Desember 2026";
}
network();
addEventListener("online", network);
addEventListener("offline", network);
if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {
    if (navigator.onLine) toast("Mode luring belum aktif.");
  });
