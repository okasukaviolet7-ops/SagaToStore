import { user, esc, save, toast, link, heading, go, $, modal } from "./core.js";
import { grade, summary, subject } from "./model.js";
import {
  plus,
  fmt,
  action,
  select,
  input,
  metric,
  say,
  bands,
  exportReport,
  redraw,
} from "./widgets.js";
const catalog = [
  "Pendidikan Agama",
  "Pendidikan Pancasila",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "Matematika",
  "Matematika Tingkat Lanjut",
  "Bahasa Indonesia Tingkat Lanjut",
  "Bahasa Inggris Tingkat Lanjut",
  "Fisika",
  "Kimia",
  "Biologi",
  "Ekonomi",
  "Sejarah",
  "Sosiologi",
  "Geografi",
  "Informatika",
  "Bahasa Arab",
  "Bahasa Jepang",
  "Bahasa Mandarin",
  "Bahasa Jerman",
  "Bahasa Prancis",
  "Antropologi",
  "Seni Budaya",
  "PJOK",
  "Prakarya",
  "Muatan Lokal",
  "IPA",
  "IPS",
  "Al-Qur’an Hadis",
  "Akidah Akhlak",
  "Fikih",
  "Sejarah Kebudayaan Islam",
  "Projek Kreatif dan Kewirausahaan",
  "Dasar Program Keahlian",
  "Konsentrasi Keahlian",
  "Praktik Kerja Lapangan",
  "Akuntansi",
  "Teknik Otomotif",
  "Rekayasa Perangkat Lunak",
  "Desain Komunikasi Visual",
];
const steps = ["Profil", "Mapel", "Nilai", "Ringkasan", "TKA", "Laporan"];
const g = () => plus().grades,
  terms = () => Array.from({ length: g().n }, (_, i) => i);
const attr = 'data-grade maxlength="100"';
const scaleError = () =>
  g().rows.some((r) =>
    r.terms
      .slice(0, g().n)
      .some((on, i) => on && Number.isNaN(grade(r.values[i], g().scale))),
  );
const overview = () => {
  const a = summary(g());
  return `<div class="metrics">${metric("Rerata seluruh nilai", fmt(a.avg), a.count + " entri valid")}${metric("Rerata semester", fmt(a.sem), "Bobot sama per semester")}${metric("Rerata mapel", fmt(a.subject), "Bobot sama per mapel")}${metric("Mapel pendukung", fmt(a.support), "Pilihan pribadi")}</div>
 <p>${a.missing} nilai belum diisi · ${a.invalid} tidak valid. Hanya angka valid yang dihitung. Rerata seluruh nilai memberi bobot sama pada tiap entri. Dua rerata lain menghitung rata-rata per kelompok dahulu. Hasil ini deskriptif dan tidak menentukan kelulusan SNBP.</p>`;
};
export const tkaValid = () =>
  g().tka.filter((r) => r.name?.trim() && Number.isFinite(grade(r.value, 100)));
export function academic() {
  let a = summary(g());
  return (
    overview() +
    `<div class="duo"><section><h3>Tren semester</h3>${bands(a.terms.map((x, i) => ["Semester " + (i + 1), x, g().scale]))}<p>Perubahan awal ke akhir dari semester terisi <b>${fmt(a.delta)}</b>. Simpangan baku populasi <b>${fmt(a.sd)}</b>. Nilai yang lebih kecil berarti rerata lebih stabil. Komposisi mapel bisa berubah.</p></section>
 <section><h3>Rerata tiap mapel</h3>${bands(a.ranked.map((r) => [r.name + (r.support ? " ★" : ""), r.avg, g().scale])) || "Belum ada nilai."}<p>★ Pendukung dipilih sendiri, periksa kesesuaiannya dengan PTN.</p></section></div>
 <h3>TKA · terpisah dari rapor</h3>${
   tkaValid()
     .map(
       (r) =>
         `<div class="line between">${esc(r.name)}<b>${fmt(grade(r.value, 100))}/100 · Rapor ${fmt(a.rows.find((v) => v.name.toLowerCase() === r.name.toLowerCase())?.avg)}/${g().scale}</b></div>`,
     )
     .join("") || "<p>Belum ada nilai TKA valid.</p>"
 }${say(!a.ranked.length ? "Masukkan nilai rapor untuk melihat pola belajarmu." : "Rerata tertinggi ada di " + esc(a.ranked[0].name) + (a.ranked.at(-1).avg < a.ranked[0].avg ? ". Coba tinjau kembali " + esc(a.ranked.at(-1).name) : "") + ". " + (a.delta > 0 ? "Rerata semester terakhirmu naik. " : "") + "Bandingkan materi yang diujikan sebelum menafsirkan selisih TKA dan rapor.", "grades")}`
  );
}
let semester = 0;
function grid() {
  const r = g(),
    a = summary(r);
  return `<div class="row between"><h3>Semester 1–${r.n}</h3><div class="row">${action("semester:-1", "←")}${select(
    "Fokus semester",
    "term",
    terms().map((i) => [i, i + 1]),
    semester,
  )}${action("semester:1", "→")}</div></div>
 <p>Skala 0–${r.scale}. Tempel tabel dari spreadsheet mulai dari sel nilai. Gunakan Tab atau panah ↑ ↓, dan titik atau koma untuk desimal. Sel abu-abu tidak dipilih.</p>
 <div class="scrollTable" id="gradebook"><table><thead><tr><th>Mapel</th>${terms()
   .map((i) => `<th>S${i + 1}</th>`)
   .join("")}<th>Rerata</th></tr></thead><tbody>
 ${r.rows
   .map(
     (v, i) =>
       `<tr><th>${esc(v.name)}</th>${terms()
         .map(
           (j) =>
             `<td>${v.terms[j] ? `<input data-cell="${i},${j}" aria-label="${esc(v.name)} semester ${j + 1}" inputmode="decimal" placeholder="—" maxlength="12" value="${esc(v.values[j])}" aria-invalid="${Number.isNaN(grade(v.values[j], r.scale))}">` : "×"}</td>`,
         )
         .join("")}<td id="avg${i}">${fmt(a.rows[i].avg)}</td></tr>`,
   )
   .join("")}</tbody></table></div>
 <div id="gradeinfo" aria-live="polite">${overview()}</div>`;
}
function subjects() {
  const r = g();
  return `<h3>Mapel di rapormu</h3><p>Centang semester saat kamu mengambil tiap mata pelajaran. Nonaktifkan tanpa menghapus nilainya. Pilih hingga dua mapel pendukung untuk analisis pribadi.</p>
 <div class="scrollTable"><table><thead><tr><th>Mata pelajaran</th>${terms()
   .map((i) => "<th>S" + (i + 1) + "</th>")
   .join("")}<th>★ Pendukung</th><th></th></tr></thead>
 <tbody>${r.rows
   .map(
     (v, i) =>
       `<tr><td><input aria-label="Nama mapel ${i + 1}" data-subj="${i}" maxlength="80" value="${esc(v.name)}"></td>${terms()
         .map(
           (j) =>
             `<td><input type="checkbox" aria-label="${esc(v.name)} S${j + 1}" data-term="${i},${j}" ${v.terms[j] ? "checked" : ""}></td>`,
         )
         .join(
           "",
         )}<td><input type="checkbox" aria-label="${esc(v.name)} pendukung" data-support="${i}" ${v.support ? "checked" : ""}></td><td>${action("dropSubject:" + i, "Hapus", "text")}</td></tr>`,
   )
   .join("")}</tbody></table></div>
 <div class="row">${input("Tambah mapel sendiri", "own", "", 'maxlength="80"')}${action("addSubject", "Tambah", "btn")}</div>
 <h3>Katalog mata pelajaran</h3><div class="row">${catalog.map((n, i) => (r.rows.some((v) => v.name === n) ? "" : action("addSubject:" + i, "+ " + n))).join("")}</div>`;
}
export function rapor(step = 1) {
  const r = g(),
    s = Math.min(6, Math.max(+step, 1));
  semester = Math.min(semester, r.n - 1);
  const invalid = scaleError();
  const dup =
    new Set(r.rows.map((x) => x.name.toLowerCase().trim())).size !==
      r.rows.length || r.rows.some((x) => !x.name.trim());
  const content = [
    () =>
      `<h2>Kenali rapormu</h2><div class="fields">${select("Jenjang", "school", ["SMA", "SMK", "MA"], r.school, attr)}${select("Kurikulum", "curriculum", ["Merdeka", "2013", "Lainnya"], r.curriculum, attr)}${input("Peminatan / jurusan", "major", r.major, attr)}${select("Jumlah semester", "n", [1, 2, 3, 4, 5, 6, 7], r.n, attr)}${select("Skala maksimum", "scale", [4, 10, 100], r.scale, attr)}</div><p>Gunakan satu skala untuk seluruh rapor. Mengubah skala tidak mengonversi angka. Jumlah semester di sini untuk pencatatan pribadi. Data disimpan otomatis di peramban ini.</p>`,
    subjects,
    grid,
    () =>
      overview() +
      bands(
        summary(r).terms.map((v, i) => ["Semester " + (i + 1), v, r.scale]),
      ),
    () =>
      `<h2>Hasil TKA</h2><p>Isi sesuai sertifikat pada skala 0–100. Tidak ada bobot otomatis. Baris tanpa nama atau nilai valid tidak masuk laporan.</p>${r.tka.map((x, i) => `<div class="row">${input("Mata pelajaran", "tk" + i, x.name, 'data-test="' + i + '" list="subjects" maxlength="80"')}${input("Nilai", "ts" + i, x.value, 'data-test="' + i + '" inputmode="decimal" maxlength="12" aria-invalid="' + Number.isNaN(grade(x.value, 100)) + '"')}${action("dropTka:" + i, "Hapus")}</div>`).join("")}<datalist id="subjects">${catalog.map((x) => "<option>" + x + "</option>").join("")}</datalist>${action("addTka", "+ Tambah nilai TKA")}`,
    () =>
      `<h2>Laporan akademik · ${esc(r.school)} ${esc(r.major)}</h2>${academic()}${summary(
        r,
      )
        .ranked.slice(0, 3)
        .map((x) =>
          link(
            "kampus/1/" + r.rows.findIndex((v) => v.name === x.name),
            "Cari prodi terkait kata “" + esc(x.name) + "” →",
            "line",
          ),
        )
        .join(
          "",
        )}<p>Pencarian berdasarkan nama mapel. Periksa persyaratan tiap prodi.</p><div class="row">${exportReport}${link("snbp", "Analisis SNBP →")}</div>`,
  ];
  return (
    heading(
      "Saga Academic Office",
      "Kalkulator Rapor",
      "Susun rapor, tinjau tren belajarmu, lalu rencanakan pilihan SNBP.",
    ) +
    `<div class="tabs wizard">${steps.map((x, i) => link("rapor/" + (i + 1), i + 1 + " · " + x, "chip " + (i + 1 === s ? "on" : ""))).join("")}</div>
 <section class="panel gradeForm">${s >= 3 && (!r.rows.length || dup) ? "<p>Isi nama mapel yang unik terlebih dahulu.</p>" + link("rapor/2", "Atur mapel") : s > 3 && invalid ? "<p>Perbaiki nilai di luar skala terlebih dahulu.</p>" + link("rapor/3", "Edit nilai") : content[s - 1]()}
 <div class="row between controls">${s > 1 ? link("rapor/" + (s - 1), "← Sebelumnya", "chip") : "<small>Langkah 1 dari 6</small>"}${s < 6 ? link("rapor/" + (s + 1), "Lanjut · " + steps[s] + " →") : link("rapor/3", "Edit nilai", "chip")}</div></section>`
  );
}
function cell(i, j) {
  return document.querySelector('[data-cell="' + i + "," + j + '"]');
}
function focusTerm(n) {
  semester = Math.min(g().n - 1, Math.max(n, 0));
  $("#term").value = semester;
  document.querySelector('[data-cell$=",' + semester + '"]')?.focus();
}
export function gradeAction(a, k) {
  const r = g();
  if (a === "semester") return focusTerm(semester + +k);
  if (a === "addSubject") {
    let name = catalog[k] || $("#own").value.trim();
    if (
      !name ||
      r.rows.some((x) => x.name.toLowerCase() === name.toLowerCase())
    )
      return toast("Pilih nama mapel baru.");
    r.rows.push(subject(name));
  } else if (a === "dropSubject") {
    if (!confirm("Hapus mapel dan nilainya?")) return;
    r.rows.splice(+k, 1);
  } else if (a === "addTka") r.tka.push({ name: "", value: "" });
  else if (a === "dropTka") r.tka.splice(+k, 1);
  else return;
  save();
  redraw();
}
document.addEventListener("input", (e) => {
  const t = e.target,
    d = t.dataset,
    r = g();
  if ("grade" in d)
    r[t.id] = ["n", "scale"].includes(t.id) ? +t.value : t.value;
  else if ("term" in d) {
    const [i, j] = d.term.split(",");
    r.rows[i].terms[j] = t.checked;
  } else if ("support" in d) {
    if (t.checked && r.rows.filter((x) => x.support).length >= 2) {
      t.checked = false;
      return toast("Pilih paling banyak dua mapel.");
    }
    r.rows[d.support].support = t.checked;
  } else if ("test" in d) {
    const name = t.id.startsWith("tk");
    r.tka[d.test][name ? "name" : "value"] = t.value;
    if (!name)
      t.setAttribute("aria-invalid", Number.isNaN(grade(t.value, 100)));
  } else if ("cell" in d) {
    const [i, j] = d.cell.split(",");
    r.rows[i].values[j] = t.value;
    t.setAttribute("aria-invalid", Number.isNaN(grade(t.value, r.scale)));
    $("#avg" + i).textContent = fmt(summary(r).rows[i].avg);
    $("#gradeinfo").innerHTML = overview();
  } else if ("subj" in d) r.rows[d.subj].name = t.value;
  else if (t.id === "term") return focusTerm(+t.value);
  else return;
  save();
});
document.addEventListener("paste", (e) => {
  if (!e.target.dataset.cell) return;
  let text = e.clipboardData
    .getData("text/plain")
    .replace(/\r/g, "")
    .replace(/\n$/, "");
  if (!/[\n\t]/.test(text)) return;
  e.preventDefault();
  let [i, j] = e.target.dataset.cell.split(",").map(Number),
    skipped = 0;
  text.split("\n").forEach((line, y) =>
    line.split("\t").forEach((x, z) => {
      if (cell(i + y, j + z)) g().rows[i + y].values[j + z] = x.trim();
      else skipped++;
    }),
  );
  save();
  redraw();
  if (skipped) toast(skipped + " sel di luar pilihan dilewati.");
});
document.addEventListener("keydown", (e) => {
  if (!e.target.dataset.cell) return;
  const [i, j] = e.target.dataset.cell.split(",").map(Number);
  const step = { ArrowUp: -1, ArrowDown: 1, Enter: 1 }[e.key];
  if (step) {
    e.preventDefault();
    for (let k = i + step; g().rows[k]; k += step)
      if (cell(k, j)) return cell(k, j).focus();
  }
});
