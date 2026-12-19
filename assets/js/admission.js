import {
  $,
  data,
  user,
  save,
  go,
  toast,
  heading,
  link,
  esc,
  day,
  subjects,
  score,
  modal,
} from "./core.js";
import {
  plus,
  action,
  options,
  input,
  select,
  metric,
  say,
  fmt,
  redraw,
  bands,
  exportReport,
} from "./widgets.js";
import { metrics, choiceChecks, summary, grade } from "./model.js";
import { academic, tkaValid } from "./rapor.js";
let schools, programs, units, rules, sources, U, P, F, provinces;
const byId = (a) => Object.fromEntries(a.map((x) => [x.id, x]));
const adm = (path) => data("admissions/" + path);
const pathways = ["snbp", "snbt"];
const getProgram = async (id) =>
  (await adm("batch" + (Number(P[id].uid) % 6)))[P[id].uid].find((x) => x.id === id);
const out = (url, label) =>
  `<a class="source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`;
const ref = (k, label) =>
  out(
    sources[k].url,
    label || (sources[k].kind === "official" ? "PTN" : "Arsip"),
  );
const unit = (p) =>
  (F[p.faculty || mapped(p)?.unit]?.name || "Belum dipetakan") +
  (mapped(p)?.secondary ? " · referensi sekunder" : "");
const name = (p) => U[p.uid].short || U[p.uid].name;
const choose = (k, id) =>
  action(
    "toggle:" + k + ":" + id,
    plus()[k].includes(id)
      ? "✓ " +
          {
            favorite: "Tersimpan",
            compare: "Dibandingkan",
            snbp: "SNBP",
            snbt: "SNBT",
          }[k]
      : {
          favorite: "☆ Simpan",
          compare: "+ Bandingkan",
          snbp: "+ SNBP",
          snbt: "+ SNBT",
        }[k],
    "chip " + (plus()[k].includes(id) ? "on" : ""),
  );
const notice = () =>
  `<div class="sourceNote"><b>Arsip 2026 · ${schools.length} kampus · ${fmt(programs.length)} prodi</b><br>Aturan seleksi mengikuti ${ref("ministry", "SNPMB 2027")}. Daftar lengkap 159 PTN dan kuota 2027 belum terverifikasi. ${link("sumber", "Cek sumber", "text")}</div>`;
const top = () =>
  `<div class="tabs wizard">${[
    ["kampus", "Kampus"],
    ["kampus/1", "Program studi"],
    ["favorit", "Tersimpan · " + plus().favorite.length],
    ["banding", "Bandingkan · " + plus().compare.length],
    ["snbp", "SNBP"],
    ["snbt", "SNBT"],
  ]
    .map(([r, t]) =>
      link(r, t, "chip " + (location.hash === "#" + r ? "on" : "")),
    )
    .join("")}</div>`;
const group = { akademik: "Akademik", vokasi: "Vokasi", ptkin: "PTKIN" };
const category = [
  "Data belum cukup",
  "Lebih rendah",
  "Menengah",
  "Lebih tinggi",
];
const rank = (p, k) => {
  let a = p.paths[k];
  if (!a?.[3]) return 0;
  let r = a[4] / a[3];
  return r < 5 ? 1 : r < 15 ? 2 : 3;
};
const policy =
  "Kategori internal berdasarkan peminat per kursi pada tahun terakhir dengan pasangan angka positif. Lebih rendah di bawah 5, menengah 5 hingga kurang dari 15, lebih tinggi mulai 15. Tahun bisa berbeda antarprodi.";
const pair = (p, k) => {
  const a = p.paths[k];
  if (!a) return "Jalur tidak tercatat";
  return rank(p, k)
    ? `${k.toUpperCase()} ${a[2]} · ${fmt(a[4] / a[3])} peminat/kursi · ${category[rank(p, k)]} · ${ref(a[2] === 2026 ? "ui25" : "detail_" + k, "Peminat")} / ${ref(a[2] === 2026 ? "ui26" : "detail_" + k, "Kursi")}`
    : "Belum ada pasangan data positif";
};
const archiveName = (p, k) => p.paths[k]?.[0] || p.name;
let identity, directoryData;
const mark = (uid, wide = false) =>
  `<img class="campusMark ${wide ? "bigMark" : ""}" loading="lazy" decoding="async" alt="Ikon ${esc(U[uid].name)}" width="62" height="62" src="${identity[uid].image}">`;
const mapped = (p) => directoryData.links[p.id];
const evidence = (p) =>
  mapped(p)
    ? out(
        mapped(p).source,
        mapped(p).secondary ? "Pemetaan sekunder" : "Pemetaan PTN",
      )
    : p.faculty
      ? ref(p.facultySource || F[p.faculty].source, "Unit")
      : "";
const unitRows = (uid) => units.filter((x) => x.uid === uid);
function facultyPanel(u) {
  const rows = unitRows(u.id);
  const count = programs.filter((p) => p.uid === u.id && p.faculty).length;
  return `<section class="panel schoolPanel"><div class="row between"><h2>Fakultas, sekolah & jurusan</h2><small>${rows.length} unit tercatat</small></div>
 ${
   rows.length
     ? `<p>${count} dari ${u.count} prodi sudah terhubung ke unit di bawah. ${count ? "Pilih jumlah prodi untuk melihat daftar yang terhubung." : "Daftar prodi tersedia terpisah. Cocokkan unit dengan situs kampus."}</p>
 ${input("Cari unit akademik", "findUnit", "", "type=search")}
 <div class="unitList">${rows
   .map((x) => {
     const n = programs.filter((p) => p.faculty === x.id).length;
     return `<div class="unitRow"><b>${esc(x.name)}</b><small>${x.url ? out(x.url, x.publication ? "Indeks berita kampus · " + x.date : x.secondary ? "Wikipedia · cek ulang" : "Situs PTN") : ref(x.source, "Situs PTN")}</small>${n ? action("unit:" + x.id, n + " prodi →") : ""}</div>`;
   })
   .join(
     "",
   )}</div><small id="emptyUnit" hidden>Nama unit tidak ditemukan.</small>`
     : `<p>Struktur kampus ini belum dapat kami verifikasi. Kamu tetap bisa mencari semua ${u.count} prodi di bawah atau memeriksa situs kampus.</p>${out("https://" + identity[u.id].domain + "/", "Cari di situs kampus")}`
 }</section>`;
}
function campusRow(u) {
  const n = unitRows(u.id).length;
  return `<article class="schoolRow"><a class="schoolIdentity" href="#universitas/${u.id}">${mark(u.id)}<div><small>${group[u.type]} · ${esc(u.city)}</small><strong>${esc(u.name)}${u.short ? " (" + u.short + ")" : ""}</strong><span>${u.count} prodi · ${n ? n + " unit tercatat" : "Unit belum dipetakan"}</span></div></a><div class="row">${choose("favorite", u.id)}${link("universitas/" + u.id, "Lihat kampus →", "chip")}</div></article>`;
}
function programRow(p, path = "") {
  const k = path || Object.keys(p.paths)[0];
  return `<article class="listing"><div class="programIdentity">${mark(p.uid)}<div><small>${esc(U[p.uid].name)} · ${p.degree} · ${Object.keys(p.paths).join(" / ").toUpperCase()}</small>${link("prodi/" + p.id, esc(archiveName(p, k)), "listingName")}<small>${p.faculty ? esc(unit(p)) + "<br>" : ""}${pair(p, k)}</small></div></div><div class="row">${choose("favorite", p.id)}${choose("compare", p.id)}${path ? choose(path, p.id) : link("prodi/" + p.id, "Detail →", "chip")}</div></article>`;
}
const map = () =>
  `<details class="mapPanel"><summary>Peta Indonesia · jelajahi kota</summary><div class="mapScroll"><div class="map">${[...new Map(schools.filter((u) => u.location).map((u) => [u.city, u])).values()].map(({ id, city, location: [x, y] }) => `<button type="button" data-v="city:${id}" style="left:${((x - 94) / 48) * 100}%;top:${((7 - y) / 19) * 100}%" aria-label="${esc(city)}" title="${esc(city)}"></button>`).join("")}</div></div><small>Titik pusat kota yang cocok secara unik di ${ref("city", "GeoNames")} (CC BY 4.0). Alamat gedung kampus belum diverifikasi. Peta ${ref("nat", "Natural Earth")}.</small></details>`;
const all = (arr, title = "Semua") => [["", title], ...arr];
let filters = {},
  context = "";
const key = (x) =>
  x
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
function directory(mode, uid = "", q = "") {
  const isProgram = mode !== "kampus",
    path = pathways.includes(mode) ? mode : "";
  const ctx = mode + "/" + uid + "/" + q;
  if (ctx !== context) {
    context = ctx;
    filters = { q, offset: 0 };
  }
  const pick = (label, k, a) => select(label, "dir" + k, all(a), filters[k]);
  const linkedIds = new Set(programs.map((x) => x.faculty));
  const faculties = units
    .filter((f) => (!uid || uid === f.uid) && linkedIds.has(f.id))
    .map((f) => [
      f.id,
      (uid ? "" : (U[f.uid].short || identity[f.uid].domain) + " · ") + f.name,
    ]);
  return `<section class="panel" id="directory" data-mode="${mode}" data-uid="${uid}">
 <div class="row between"><h2>${path ? "Tambahkan pilihan" : isProgram ? "Temukan program studi" : "Direktori kampus"}</h2>${action("clearDir", "Atur ulang", "text")}</div>
 <div class="filterGrid">${input(isProgram ? "Cari kampus atau program studi" : "Kampus, fakultas, jurusan atau kota", "dirq", filters.q, 'type="search" placeholder="Contoh: UGM"')}
 ${!uid ? pick("Provinsi", "province", provinces) + pick("Jenis PTN", "type", Object.entries(group)) : ""}
 ${
   !path
     ? pick("Jalur", "path", [
         ["snbp", "SNBP"],
         ["snbt", "SNBT"],
       ])
     : ""
 }
 ${
   isProgram
     ? pick("Jenjang", "degree", ["S1", "D4", "D3"]) +
       (faculties.length
         ? pick("Unit dengan prodi tertaut", "faculty", faculties)
         : "") +
       pick(
         "Persaingan",
         "rank",
         category.map((n, i) => [i, n]),
       ) +
       input(
         "Batas UKT tertinggi (Rp)",
         "dirfee",
         filters.fee,
         'type="number" min="0" placeholder="Hanya biaya terverifikasi"',
       ) +
       pick("Bukti prodi", "direct", [["yes", "Ada rujukan PTN"]])
     : ""
 }${pick("Simpanan", "saved", [["yes", "Hanya tersimpan"]])}</div>
 ${isProgram ? "<small>" + policy + " Jika jalur tidak dipilih, indikator mengutamakan SNBP.</small>" : map()}
 <div id="matches" aria-live="polite"></div></section>`;
}
export function displayDirectory() {
  const el = $("#directory");
  if (!el) return;
  const { mode, uid } = el.dataset,
    isProgram = mode !== "kampus",
    f = filters;
  const path = pathways.includes(mode) ? mode : f.path;
  const terms = key(f.q || "").split(" ");
  const validU = schools.filter(
    (u) =>
      (!uid || u.id === uid) &&
      (!f.type || u.type === f.type) &&
      (!f.province || u.provinces.includes(f.province)),
  );
  const lookup = new Map(
    validU.map((u) => [
      u.id,
      key(
        [
          u.name,
          u.short,
          identity[u.id].domain.split(".")[0],
          u.city,
          u.id,
          ...u.provinces,
          ...(isProgram ? [] : unitRows(u.id).map((x) => x.name)),
        ].join(" "),
      ),
    ]),
  );
  const match = (str) => terms.every((t) => str.includes(t));
  const has = new Set(
    programs.filter((p) => !path || p.paths[path]).map((p) => p.uid),
  );
  const list = (
    isProgram
      ? programs.filter((p) => {
          if (
            !lookup.has(p.uid) ||
            (path && !p.paths[path]) ||
            (f.degree && p.degree !== f.degree) ||
            (f.faculty && p.faculty !== f.faculty) ||
            (f.direct && !p.direct) ||
            (f.fee && (p.fee == null || p.fee > +f.fee)) ||
            (f.rank && rank(p, path || Object.keys(p.paths)[0]) !== +f.rank)
          )
            return false;
          return match(
            lookup.get(p.uid) +
              " " +
              key(p.name + " " + p.id + " " + (p.paths.snbt?.[0] || "")),
          );
        })
      : validU.filter((u) => has.has(u.id) && match(lookup.get(u.id)))
  ).filter((x) => !f.saved || plus().favorite.includes(x.id));
  if (f.q) {
    const priority = (x) => {
      const u = isProgram ? U[x.uid] : x;
      return [u.short, identity[u.id].domain.split(".")[0], u.name, u.id].some(
        (n) => n && terms.includes(key(n)),
      )
        ? 0
        : 1;
    };
    list.sort((a, b) => priority(a) - priority(b));
  }
  const n = isProgram ? 15 : 16,
    start = f.offset >= list.length ? 0 : f.offset;
  filters.offset = start;
  $("#matches").classList.toggle("schoolGrid", !isProgram);
  $("#matches").innerHTML =
    `<p><b>${fmt(list.length)} hasil</b>${list.length ? " · " + (start + 1) + "–" + Math.min(start + n, list.length) : " · Coba perluas filter atau kata kunci."}</p>${list
      .slice(start, start + n)
      .map((x) => (isProgram ? programRow(x, path) : campusRow(x)))
      .join(
        "",
      )}<div class="row controls">${start ? action("offset:" + (start - n), "← Sebelumnya") : ""}${start + n < list.length ? action("offset:" + (start + n), "Berikutnya →") : ""}</div>`;
}
function campus(u) {
  return (
    heading(
      group[u.type] + " · " + u.id,
      mark(u.id, true) + esc(u.name),
      esc(u.city + " · " + u.provinces.join(" / ")),
    ) +
    top() +
    `<div class="row schoolLinks">${action("viewPrograms", "Lihat " + u.count + " prodi ↓", "btn")}${choose("favorite", u.id)}${out(u.url.includes("ac.idb.") ? "https://poltera.ac.id/" : u.url.trim(), "Situs kampus")}${out(identity[u.id].source, "Asal ikon")}${ref("ptn", "Arsip 2026")}</div>` +
    facultyPanel(u) +
    notice() +
    directory("prodi", u.id)
  );
}
const disclaimer =
  "Probabilitas personal belum dapat dihitung secara andal karena data hasil seleksi individual tidak tersedia.";
const method =
  "Diterima ÷ peminat adalah tingkat penerimaan historis. Kursi ÷ peminat adalah rasio kapasitas. Peminat ÷ kursi mengukur persaingan. Semua memakai jalur, prodi, dan tahun yang sama. Tanda — berarti data tidak tersedia atau pembagi nol.";
const percent = (n) => (n === null ? "—" : fmt(n) + "%");
function trend(p, k) {
  const { history: h, portfolio, name } = p.paths[k],
    latest = h[2026];
  const render = (attr) => {
    const rows = Object.entries(h).map(([y, x]) => [
      y,
      attr === "competition" ? metrics(h, y).competition : x[attr],
    ]);
    const max = Math.max(0, ...rows.map((r) => r[1] || 0));
    return bands(rows.map(([y, x]) => [y, x, max]));
  };
  const rows = Object.entries(h)
    .map(([y, r]) => {
      const m = metrics(h, y);
      return `<tr><th>${y}${y === "2022" ? "*" : ""}</th><td>${fmt(r.seats)}</td><td>${fmt(r.applicants)}</td><td>${fmt(r.accepted)}</td><td>${percent(m.rate)}</td><td>${percent(m.capacity)}</td><td>${fmt(m.competition)}</td><td>${r.demandSource ? ref(r.source, "Kursi") + " / " + ref(r.demandSource, "Hasil") : ref(r.source, "Arsip")}</td></tr>`;
    })
    .join("");
  return `<section class="trend"><h3>${k.toUpperCase()} · ${esc(name)}</h3><p>Portofolio 2026 · ${esc(portfolio)} ${ref("prodi_" + k, "Arsip")}</p>
 <div class="row">${["applicants", "seats", "competition"].map((t, i) => action("chart:" + i, ["Peminat", "Kursi", "Peminat/kursi"][i], "chip " + (!i ? "on" : ""))).join("")}</div>
 ${["applicants", "seats", "competition"].map((t, i) => `<div class="plot" ${i ? "hidden" : ""}>${render(t)}</div>`).join("")}
 <div class="scrollTable"><table><thead><tr><th>Tahun</th><th>Kursi</th><th>Peminat</th><th>Diterima</th><th>Penerimaan</th><th>Rasio kursi</th><th>Peminat/kursi</th><th>Sumber</th></tr></thead><tbody>${rows}</tbody></table></div>
 ${latest.minimum != null ? "<p>Kursi minimum menurut " + ref(latest.minimumSource, "Unair 2026") + " · " + latest.minimum + ". Tabel memuat angka arsip.</p>" : ""}
 ${latest.archivedSeats != null ? "<p>Arsip memuat " + ref("prodi_" + k, latest.archivedSeats + " kursi") + ". Tabel menggunakan rilis UI.</p>" : ""}
 <small>* 2022 adalah jalur pendahulu (${k === "snbp" ? "SNMPTN" : "SBMPTN"}). Aturan berubah antarperiode. ${method}</small></section>`;
}
async function program(id) {
  const p = await getProgram(id);
  return (
    heading(
      p.degree + " · " + id,
      mark(p.uid, true) + esc(p.name),
      link("universitas/" + p.uid, esc(U[p.uid].name) + " →", "text"),
    ) +
    top() +
    `<div class="row">${choose("favorite", id)}${choose("compare", id)}${Object.keys(
      p.paths,
    )
      .map((k) => choose(k, id))
      .join("")}</div>` +
    notice() +
    `<article class="panel"><h2>Profil program</h2><p>${esc(unit(p))} ${evidence(p)} ${esc(p.campus)}</p>
 <p>Akreditasi · ${esc(p.accreditation || "Belum terverifikasi")} ${p.accreditation ? ref(p.infoSource, "Profil UGM") : ""}</p>
 <p>UKT per semester · ${p.fees ? ref(p.fees.source, "UGM 2026") + " · " + p.fees.groups.map((x) => "Rp" + fmt(x)).join(" / ") + ". Kelompok ditentukan universitas." : "Belum terverifikasi"}</p>
 ${p.career ? "<p>Prospek · " + esc(p.career) + " " + ref(p.infoSource, "Profil UGM") + "</p>" : ""}
 <p>Departemen, durasi, mapel pendukung, persyaratan khusus${p.career ? "" : " dan prospek kerja"} belum dipastikan. ${out(U[p.uid].url.includes("ac.idb.") ? "https://poltera.ac.id/" : U[p.uid].url.trim(), "Periksa situs kampus")}</p>
 <small>Diakses 18 Desember 2026 · ${p.evidence.map((k) => ref(k, "Rujukan PTN")).join(" · ") || "Arsip sekunder"}</small>
 ${Object.keys(p.paths)
   .map((k) => trend(p, k))
   .join("")}<p>${disclaimer}</p></article>`
  );
}
async function compare(ids, path) {
  const list = await Promise.all(ids.filter((id) => P[id]).map(getProgram));
  if (!list.length)
    return (
      "<p>Tekan + Bandingkan pada satu hingga empat program.</p>" +
      link("kampus/1", "Cari prodi")
    );
  return `<section class="panel"><h2>Perbandingan prodi</h2><div class="scrollTable"><table class="comparison"><tbody>${[
    [
      "Kampus",
      (p) =>
        mark(p.uid) + link("universitas/" + p.uid, esc(U[p.uid].name), "text"),
    ],
    [
      "Prodi",
      (p) => link("prodi/" + p.id, p.degree + " " + esc(p.name), "text"),
    ],
    ["Unit", (p) => esc(unit(p))],
    [
      "UKT maks. 2026",
      (p) =>
        p.fees
          ? ref(p.fees.source, "Rp" + fmt(Math.max(...p.fees.groups)))
          : "—",
    ],
    ...(path ? [path] : pathways).flatMap((k) => [
      [
        k.toUpperCase() + " 2026",
        (p) =>
          p.paths[k]
            ? ref(
                p.paths[k].history[2026].source,
                fmt(p.paths[k].history[2026].seats) + " kursi",
              )
            : "—",
      ],
      ["Persaingan", (p) => pair(P[p.id], k)],
    ]),
    ...(!path ? [["Pilihan", (p) => choose("compare", p.id)]] : []),
  ]
    .map(
      ([label, f]) =>
        `<tr><th>${label}</th>${list.map((p) => "<td>" + f(p) + "</td>").join("")}</tr>`,
    )
    .join("")}</tbody></table></div><small>${policy}</small></section>`;
}

const yno = [["", "Belum diisi"], "Ya", "Tidak"];
const profile = () => plus().profile;
const question = (text, id, opts = yno) =>
  select(text, id, opts, profile()[id], "data-profile");
const detail = (text, id) =>
  input(text, id, profile()[id], 'data-profile maxlength="160"');
const selected = (k) =>
  plus()
    [k].filter((id) => P[id]?.paths[k])
    .map((id) => ({
      ...P[id],
      provinces: U[P[id].uid].provinces,
      portfolio: P[id].paths[k][1],
    }));
const guideline = (k) =>
  k === "snbp"
    ? "Urutan menentukan prioritas. Jika memilih dua prodi, minimal satu PTN harus berada di provinsi sekolah. Bobot rerata seluruh mapel minimal 50%. Gabungan maksimal dua mapel pendukung, portofolio dan/atau prestasi paling banyak 50%. PTN menetapkan mapel serta bobotnya. Diperlukan TKA lengkap. Tidak ada rumus penggabungan TKA di sini."
    : "Satu atau dua pilihan bebas. Tiga pilihan harus memadukan S1 dan vokasi, atau seluruhnya vokasi dengan minimal satu D3. Empat pilihan harus memuat satu atau dua S1, sisanya vokasi dengan minimal satu D3. Urutan menandakan prioritas.";
const checks = (k) =>
  choiceChecks(k, selected(k), profile(), rules)
    .map(
      ({ status, text }) =>
        `<div class="line"><b class="${status ? "pass" : ""}">${status === null ? "Belum pasti" : status ? "Sesuai" : "Periksa"}</b><span>${esc(text)}</span></div>`,
    )
    .join("") +
  "<small>Cek awal berdasarkan masukan pribadi dan arsip wilayah serta portofolio 2026. Persyaratan khusus dan ketersediaan 2027 tetap perlu dikonfirmasi.</small>";
const scorePanel = () => {
  const history = user.history
    .map((h, i) =>
      h.exam ? [i, h.day + " · " + score(h.rows).accuracy + "% benar"] : null,
    )
    .filter(Boolean);
  return `<details open><summary>Skor UTBK & latihan</summary><p>Setiap catatan berdiri sendiri. Bandingkan hanya skor dengan skala, tahun dan tes yang sepadan. Gunakan label subtes pada sertifikat untuk tahun sebelumnya.</p>
 <form id="scores"><div class="fields">${select("Sumber", "origin", ["UTBK resmi", "Tryout eksternal"])}${select("Tahun", "year", [2027, 2026, 2025, 2024, 2023, 2022])}${input("Skor total / rerata jika tersedia", "overall", "", 'inputmode="decimal"')}</div>
 <div class="fields">${subjects.map((s, i) => input(i === 4 ? "Literasi Ilmu Pengetahuan / Bahasa Indonesia (lama)" : s, "subscore" + i, "", 'inputmode="decimal"')).join("")}</div>
 <p>Skala input 0–1.000. Untuk skala lain, simpan catatan secara terpisah.</p>${action("saveScore", "Simpan skor", "btn")}</form>
 <div class="row">${history.length ? select("Hasil SagaToEdu", "importExam", history) + action("importExam", "Impor persentase benar") : link("tryout", "Ikuti tryout SagaToEdu", "line")}</div></details>${scoreSummary(true)}`;
};
function scoreSummary(edit = false) {
  return (
    plus()
      .scores.map((s, i) => {
        const practice = s.source === "SagaToEdu",
          max = practice ? 100 : 1000;
        const rows = subjects
          .map((x, i) => [
            i === 4 && +s.year < 2027 && !practice
              ? "Literasi Bahasa Indonesia"
              : x,
            grade(s[i], max),
            max,
            practice ? "%" : "",
          ])
          .filter((r) => Number.isFinite(r[1]));
        const worst = rows.slice().sort((a, b) => a[1] - b[1])[0];
        return `<article class="scoreRecord"><h3>${esc(s.source)} · ${esc(s.year)}</h3><p>${practice ? "Akurasi latihan" : "Skor yang dicatat"} · ${fmt(grade(s.overall, max))}${practice ? "%" : ""}</p>${bands(rows)}
 ${worst ? `<p>Prioritas belajar dari skor terendah · ${esc(worst[0])}.</p><label>Skenario peningkatan pribadi <input type="range" min="0" max="${Math.floor(max - worst[1])}" value="0" data-target="${worst[1]}"><output>${fmt(worst[1])}</output></label>` : ""}${edit ? action("dropScore:" + i, "Hapus catatan") : ""}</article>`;
      })
      .join("") ||
    "<p>Belum ada skor. Rencana pilihan tetap bisa diperiksa.</p>"
  );
}
function planning(k) {
  const bp = k === "snbp",
    a = summary(plus().grades),
    list = selected(k);
  return (
    heading(
      bp ? "Saga Strategy Room" : "Saga Research Center",
      "Rasionalisasi " + k.toUpperCase(),
      "Periksa aturan pilihan dan lihat persaingan historis tanpa menebak peluang pribadi.",
    ) +
    top() +
    notice() +
    `<div class="layout reverse"><section class="panel"><h2>Profil ${k.toUpperCase()}</h2>
 <small>Opsional · tersimpan hanya di peramban ini. Jangan cantumkan nomor identitas.</small>
 ${
   bp
     ? `<div class="metrics">${metric("Rapor", fmt(a.avg), esc(plus().grades.school))}${metric("Pendukung", fmt(a.support))}${metric("TKA", tkaValid().length, "mapel")}</div>${link("rapor/1", "Buka kalkulator rapor →", "text")}
 <div class="fields">${question("Siswa eligible di PDSS?", "eligible")}${question("Provinsi sekolah", "province", all(provinces, "Pilih provinsi"))}${question("Nilai TKA lengkap?", "tka")}${detail("Prestasi akademik", "achievement")}${detail("Prestasi nonakademik", "extra")}${detail("Riwayat sekolah beserta sumber", "schoolHistory")}</div>`
     : `<div class="fields">${question("Tahun lulus", "grad", all([...rules.snbt.graduates, "Lainnya"], "Pilih tahun"))}${question("Lulus SNBP 2025–2027?", "previous")}</div>${scorePanel()}`
 }
 </section><aside class="panel"><h3>Ketentuan 2027</h3><p>${guideline(k)}</p>${ref("pdf", "Dokumen SNPMB 2027")}<p>${disclaimer}</p></aside></div>
 <section class="panel picks"><h2>Pilihanmu · ${list.length}/${rules[k].max}</h2>
 ${list.map((p, i) => `<div class="listing"><div><b>${i + 1} · ${esc(name(p))} / ${p.degree}</b>${link("prodi/" + p.id, esc(archiveName(p, k)), "listingName")}${p.portfolio !== "Tidak Ada" ? question("Portofolio " + esc(p.portfolio) + " siap?", "port" + p.id) : ""}</div><div class="row">${i ? action("raise:" + k + ":" + i, "↑ Naik") : ""}${choose(k, p.id)}</div></div>`).join("") || "<p>Gunakan pencarian di bawah untuk menambahkan program studi.</p>"}
 <div id="checks" data-path="${k}">${checks(k)}</div>${list.length ? link("analisis/" + (bp ? 1 : 2), "Lihat analisis →") : ""}</section>` +
    directory(k)
  );
}
function alternatives(k) {
  const list = selected(k),
    f = profile();
  const options = programs.filter(
    (p) =>
      p.paths[k] &&
      !plus()[k].includes(p.id) &&
      list.some((x) => key(archiveName(x, k)) === key(archiveName(p, k))) &&
      (!f.altDegree || p.degree === f.altDegree) &&
      (!f.altProvince || U[p.uid].provinces.includes(f.altProvince)) &&
      (!f.budget || (p.fee != null && p.fee <= +f.budget)),
  );
  const ratio = (p) => (rank(p, k) ? p.paths[k][4] / p.paths[k][3] : Infinity);
  return `<p>Nama prodi sama dengan pilihanmu · ${options.length} alternatif. Diurutkan dari peminat per kursi terendah, lalu data yang belum lengkap. Ini bahan pembanding, tanpa jaminan lolos. Uji ulang kombinasi setelah mengganti pilihan.</p>${options
    .sort((a, b) => ratio(a) - ratio(b))
    .slice(0, 10)
    .map((p) => programRow(p, k))
    .join("")}`;
}
async function analysis(k) {
  const list = selected(k),
    bp = k === "snbp",
    f = profile();
  if (!list.length)
    return (
      heading("Rasionalisasi", "Pilih prodi terlebih dahulu") +
      link(k, "Atur pilihan")
    );
  const records = await Promise.all(list.map((p) => getProgram(p.id)));
  plus().recent[k] =
    day() + " · " + list.map((p) => name(p) + " " + p.name).join(" / ");
  save();
  return (
    heading(
      "Rencana pribadi · " + day(),
      "Analisis " + k.toUpperCase() + " 2027",
    ) +
    `<div class="row">${link(k, "← Edit pilihan", "chip")}${exportReport}</div>` +
    notice() +
    `<section class="panel"><h2>Periksa syarat dan kombinasi</h2><div id="checks" data-path="${k}">${checks(k)}</div><p>${guideline(k)} ${ref("pdf", "Aturan 2027")}</p>
 ${bp ? academic() + "<p>Prestasi akademik · " + esc(f.achievement || "—") + "<br>Nonakademik · " + esc(f.extra || "—") + "<br>Riwayat sekolah · " + esc(f.schoolHistory || "—") + ". Catatan ini tidak diberi bobot.</p>" : scoreSummary() + "<p>Skor mandiri, hasil eksternal, dan persentase benar SagaToEdu adalah pengukuran terpisah. Distribusi skor per prodi yang tepercaya belum tersedia. Skenario peningkatan adalah sasaran belajar pribadi.</p>"}</section>${await compare(plus()[k], k)}
 ${records
   .map((p, i) => {
     const a = P[p.id].paths[k],
       h = p.paths[k].history;
     const complete = Object.values(h).filter(
       (v) => v.seats != null && v.applicants != null,
     ).length;
     return `<section class="panel"><div class="tag">Pilihan ${i + 1} · ${esc(name(p))} · ${p.degree}</div><h2>${esc(archiveName(P[p.id], k))}</h2>
 ${say((a[3] ? `Pada ${a[2]}, ${fmt(a[4])} peminat memperebutkan ${fmt(a[3])} kursi, sekitar ${fmt(a[4] / a[3])} orang per kursi. Semakin tinggi angka ini, semakin ketat persaingan historisnya.` : "Pasangan data peminat dan kursi positif belum tersedia.") + " " + disclaimer, "analyze")}
 <p>${complete}/5 tahun dengan data kursi dan peminat · ${p.evidence.length ? "Ada rujukan kampus untuk sebagian informasi" : "Hanya arsip sekunder"}. ${bp ? "Mapel pendukung khusus prodi dan bobot PTN belum terverifikasi. Konfirmasi dengan kampus sebelum menilai kesesuaian." : "Gunakan subtes terlemah untuk menyusun jadwal latihan."} ${link("prodi/" + p.id, "Profil & rujukan →", "text")}</p>${trend(p, k)}</section>`;
   })
   .join("")}
 <section class="panel"><h2>Alternatif satu bidang</h2><div class="fields">${question("Provinsi", "altProvince", all(provinces))}${question("Jenjang", "altDegree", all(["S1", "D4", "D3"]))}${input("UKT maksimum (Rp)", "budget", f.budget, 'type="number" min="0" data-profile')}</div><small>Batas biaya hanya menyertakan UKT terverifikasi.</small><div id="alternatives" data-path="${k}">${alternatives(k)}</div>${link(k, "Sesuaikan pilihan →")}</section>`
  );
}
export async function admission(r, a, b) {
  if (!programs) {
    const values = await Promise.all(
      [
        "universities",
        "programs",
        "faculties",
        "rules",
        "sources",
        "marks",
        "directory",
      ].map(adm),
    );
    [schools, programs, units, rules, sources, identity, directoryData] =
      values;
    units = units.concat(
      directoryData.units.map((x) => ({ ...x, url: x.source })),
    );
    const linked = (p) => p.faculty || mapped(p)?.unit || null;
    programs = programs.map((p) => ({
      ...p,
      faculty: linked(p),
      direct: p.direct || mapped(p)?.secondary === false,
    }));

    U = byId(schools);
    P = byId(programs);
    F = byId(units);
    provinces = [
      ...new Set([
        ...schools.flatMap((u) => u.provinces),
        "Papua Tengah",
        "Papua Pegunungan",
      ]),
    ].sort();
  }
  if (pathways.includes(r)) return planning(r);
  if (r === "analisis") return analysis(a === "1" ? "snbp" : "snbt");
  if (r === "universitas" && U[a]) return campus(U[a]);
  if (r === "prodi" && P[a]) return program(a);
  if (r === "banding")
    return (
      heading("Saga University World", "Bandingkan prodi") +
      top() +
      notice() +
      (await compare(plus().compare))
    );
  if (r === "favorit")
    return (
      heading("Koleksi", "Kampus & prodi tersimpan") +
      top() +
      notice() +
      `<section class="panel">${
        plus()
          .favorite.map((id) =>
            U[id] ? campusRow(U[id]) : P[id] ? programRow(P[id]) : "",
          )
          .join("") || link("kampus", "Jelajahi kampus")
      }</section>`
    );
  if (r === "sumber")
    return (
      heading("Data penerimaan", "Sumber & cakupan") +
      notice() +
      `<section class="panel"><h2>Data per 19 Desember 2026</h2><p>${programs.filter((x) => x.direct).length} dari ${fmt(programs.length)} program dilengkapi bukti langsung dari UI, UGM, Unair, Untirta dan PNJ. ${units.filter((x) => !x.secondary).length} unit bersumber dari kampus. ${units.filter((x) => x.secondary).length} unit tambahan dari Wikipedia dan indeks berita kampus perlu dicek ulang. Ikon kampus bersumber dari situs kampus, layanan ikon situs, atau Wikimedia. Ikon tidak menandakan kerja sama. Angka unit mencakup fakultas, sekolah, jurusan dan unit vokasi. Klik nama kampus untuk meninjau sumber setiap unit. Arsip 2026 adalah kompilasi pihak ketiga. Verifikasi ulang pada situs resmi sebelum mendaftar.</p><p>${method} ${policy}</p>${Object.entries(
        sources,
      )
        .map(
          ([k, v]) =>
            `<div class="line between">${ref(k, new URL(v.url).hostname + " · " + k)}<small>${v.accessed}</small></div>`,
        )
        .join("")}</section>`
    );
  return (
    heading(
      "Saga University World",
      "Eksplorasi Kampus",
      "Cari kampus atau prodi. Simpan pilihanmu, lalu bandingkan hingga empat prodi.",
    ) +
    top() +
    notice() +
    directory(
      a === "1" ? "prodi" : "kampus",
      "",
      plus().grades.rows[b]?.name || "",
    )
  );
}
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "findUnit") {
    let shown = 0;
    document.querySelectorAll(".unitRow").forEach((x) => {
      x.hidden = !key(x.querySelector("b").textContent).includes(key(t.value));
      if (!x.hidden) shown++;
    });
    $("#emptyUnit").hidden = shown !== 0;
  }
  if (t.closest("#directory") && t.id.startsWith("dir")) {
    filters[t.id.slice(3)] = t.value;
    filters.offset = 0;
    displayDirectory();
  }
  if ("profile" in t.dataset) {
    profile()[t.id] = t.value;
    save();
    if ($("#checks"))
      $("#checks").innerHTML = checks($("#checks").dataset.path);
    if ($("#alternatives"))
      $("#alternatives").innerHTML = alternatives(
        $("#alternatives").dataset.path,
      );
  }
  if ("target" in t.dataset)
    t.nextElementSibling.textContent =
      fmt(+t.dataset.target) +
      " + " +
      t.value +
      " → " +
      fmt(+t.dataset.target + +t.value);
});
export function admissionAction(a, k, id, el) {
  const p = plus();
  if (a === "viewPrograms") {
    $("#directory").scrollIntoView();
    $("#dirq").focus({ preventScroll: true });
    return;
  }
  if (a === "unit") {
    filters = { faculty: k, offset: 0 };
    document
      .querySelectorAll("#directory input,#directory select")
      .forEach((x) => (x.value = x.id === "dirfaculty" ? k : ""));
    displayDirectory();
    $("#directory").scrollIntoView();
    return;
  }
  if (a === "chart") {
    const root = el.closest(".trend");
    root.querySelectorAll(".plot").forEach((x, i) => (x.hidden = i !== +k));
    root
      .querySelectorAll('[data-v^="chart"]')
      .forEach((x) => x.classList.toggle("on", x === el));
    return;
  }
  if (a === "clearDir") {
    filters = { offset: 0 };
    redraw();
    return;
  }
  if (a === "offset" || a === "city") {
    if (a === "city") {
      filters = { offset: 0, q: U[k].city };
      redraw();
    } else {
      filters.offset = +k;
      displayDirectory();
    }
    $("#matches")?.scrollIntoView({ block: "start" });
    return;
  }
  if (a === "toggle") {
    const list = p[k],
      i = list.indexOf(id);
    if (i < 0) {
      const max = rules[k]?.max ?? (k === "compare" ? 4 : Infinity);
      if (list.length >= max)
        return toast(
          "Maksimal " + max + " pilihan. Hapus satu pilihan terlebih dahulu.",
        );
      list.push(id);
      toast(
        k === "favorite"
          ? "Tersimpan"
          : k === "compare"
            ? "Ditambahkan ke perbandingan"
            : "Ditambahkan ke " + k.toUpperCase(),
      );
    } else {
      list.splice(i, 1);
      toast("Dihapus dari pilihan");
    }
  } else if (a === "raise") {
    const list = p[k];
    list.splice(+id - 1, 0, ...list.splice(+id, 1));
  } else if (a === "saveScore") {
    let s = { source: $("#origin").value, year: $("#year").value };
    let any = false;
    for (const key of ["overall", ...subjects.keys()]) {
      const t = $(key === "overall" ? "#overall" : "#subscore" + key),
        v = grade(t.value, 1000);
      if (Number.isNaN(v)) {
        t.focus();
        return toast("Masukkan angka 0–1.000.");
      }
      if (v != null) {
        any = true;
        s[key] = String(v);
      }
    }
    if (!any) return toast("Masukkan minimal satu nilai.");
    p.scores.push(s);
  } else if (a === "importExam") {
    const h = user.history[$("#importExam").value];
    if (!h?.exam) return;
    const s = {
      source: "SagaToEdu",
      year: h.day,
      overall: String(score(h.rows).accuracy),
    };
    subjects.forEach(
      (_, i) =>
        (s[i] = String(score(h.rows.filter((r) => r.subject === i)).accuracy)),
    );
    if (p.scores.some((x) => JSON.stringify(x) === JSON.stringify(s)))
      return toast("Hasil ini sudah diimpor.");
    p.scores.push(s);
  } else if (a === "dropScore") p.scores.splice(+k, 1);
  else return;
  save();
  redraw();
}
