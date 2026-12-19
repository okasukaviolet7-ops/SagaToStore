import {
  $,
  user,
  day,
  save,
  modal,
  toast,
  esc,
  heading,
  link,
  score,
  statistics,
  topics,
  subjects,
  levels,
  bar,
  data,
  go,
} from "./core.js";
import {
  action,
  select,
  input,
  field,
  say,
  plus,
  redraw,
  metric,
  bands,
  download,
} from "./widgets.js";
const topicOpts = topics.map((t, i) => [i, subjects[t.s] + " · " + t.name]);
const reasons = ["Konsep", "Salah baca", "Perhitungan", "Waktu", "Menebak"];
const any = (arr) => [["", "Semua"], ...arr];
const search = (list) =>
  input("Cari", "searchExtra", "", 'type="search" placeholder="Kata kunci"') +
  list.join("");
const noteRow = (r, i) =>
  `<article class="item searchable"><small>${esc(topics[r.topic]?.name)} · ${esc(r.tag)} · ${esc(r.date)}</small><h3>${esc(r.title)}</h3><p style="white-space:pre-wrap">${esc(r.body)}</p><div class="row">${action("note:" + i, "Edit")}${action("deleteNote:" + i, "Hapus")}</div></article>`;
function noteEditor(i) {
  const x = plus().notes[i] || {};
  modal(
    "<h2>Catatan belajar</h2>" +
      select("Topik", "topicNote", topicOpts, x.topic) +
      input("Judul", "titleNote", x.title, 'maxlength="120"') +
      field("Catatan", "bodyNote", x.body, 'rows="5" maxlength="20000"') +
      input("Tag", "tagNote", x.tag, 'maxlength="120"') +
      action("saveNote:" + (i ?? ""), "Simpan", "btn"),
  );
}
function cards() {
  const list = plus().cards,
    i = list.findIndex((r) => r.due <= day()),
    c = list[i];
  return `<div class="duo"><section class="panel"><div class="tag">${list.filter((r) => r.due <= day()).length} kartu jatuh tempo</div>${c ? `<h2>${esc(c.front)}</h2><details><summary>Balik kartu</summary><p>${esc(c.back)}</p><div class="row">${action("forget:" + i, "Lupa") + action("remember:" + i, "Ingat", "btn")}</div></details>` : "<p>Belum ada kartu yang perlu diulang. Tambah kartu dari materi atau buat sendiri.</p>"}
 <p>Jika ingat, jarak pengulangan bertambah dua kali lipat mulai dari dua hari, maksimal 365 hari. Jika lupa, ulangi besok.</p>${action("lessonCards", "Tambahkan kartu dari 16 materi")}</section>
 <section class="panel"><h2>Buat kartu</h2>${input("Pertanyaan", "front", "", 'maxlength="400"')}${field("Jawaban", "back", "", 'maxlength="2000"')}${action("newCard", "Simpan kartu", "btn")}</section></div>
 <h3>Koleksi · ${list.length}</h3>${list.map((r, i) => `<div class="line between"><div>${esc(r.front)}<small>Ulangi ${esc(r.due)}</small></div>${action("deleteCard:" + i, "Hapus")}</div>`).join("")}`;
}
async function errors() {
  let last = new Map(),
    wrong = new Map();
  user.history.forEach((h, i) =>
    h.rows.forEach((r, j) => {
      if (r.choice == null) return;
      last.set(r.id, r.ok);
      if (!r.ok) wrong.set(r.id, { ...r, i, j, exam: h.exam });
    }),
  );
  const drills = wrong.size ? await data("questions/practice") : [];
  const orbit =
    [...wrong.values()].some((x) => x.exam) && !user.active?.exam
      ? await data("questions/orbit")
      : [];
  return `<section class="panel"><div class="fields">${select("Topik", "errTopic", any(topicOpts))}${select("Tingkat", "errLevel", any(levels.slice(1).map((s, i) => [i + 1, s])))}${select("Alasan", "errReason", any(reasons))}${select("Status", "errState", any(["Ulangi", "Diperbaiki"]))}</div><div class="errorRows">${
    [...wrong.values()]
      .reverse()
      .map((r) => {
        const q = (r.exam ? orbit : drills).find((q) => q.id === r.id);
        if (!q) return "<p>Tinjauan tryout tersedia setelah ujian selesai.</p>";
        const state = last.get(r.id) ? "Diperbaiki" : "Ulangi";
        return `<article data-err="${r.id}" data-topic="${r.topic}" data-level="${q.difficulty}" data-state="${state}" class="item">
 <small>${topics[r.topic].name} · ${levels[q.difficulty]} · ${state}</small><p>${esc(q.prompt)}</p><div class="row">${link("ulas/" + r.i + "/" + r.j, "Lihat pembahasan", "text")}${select("Penyebab", "reason" + r.id, [["", "Belum diisi"], ...reasons], plus().reasons[r.id], 'data-reason="' + r.id + '"')}</div></article>`;
      })
      .join("") ||
    say(
      "Belum ada kesalahan tercatat. Kerjakan latihan dan temukan konsep yang perlu diulas.",
      "encourage",
    )
  }</div>${link("latihan/6", "Ulangi kesalahan latihan")}</section>`;
}
function monthView(month) {
  const sessions = user.history.filter((h) => h.day.startsWith(month)),
    rows = sessions.flatMap((h) => h.rows),
    s = score(rows);
  const delta =
    sessions.length >= 2
      ? score(sessions.at(-1).rows).accuracy - score(sessions[0].rows).accuracy
      : null;
  const results = topics
    .map((t, i) => [t.name, score(rows.filter((r) => r.topic === i))])
    .filter((r) => r[1].done)
    .sort((a, b) => b[1].accuracy - a[1].accuracy);
  return `<div class="metrics">${metric("Soal dijawab", s.done)}${metric("Waktu menjawab", Math.round(rows.reduce((n, r) => n + r.ms, 0) / 60000) + " mnt")}${metric("Akurasi", rows.length ? s.accuracy + "%" : "—")}${metric("Perubahan", delta == null ? "—" : delta + " pp", "Sesi pertama ke terakhir")}</div>
 ${say(results.length ? "Topik dengan akurasi tertinggi bulan ini adalah " + results[0][0] + ". Komposisi soal tiap sesi dapat berbeda." : "Belum ada jawaban bulan ini. Coba tantangan harian untuk memulai.", "results")}
 ${bands(results.map(([n, x]) => [n, x.accuracy, 100, "%"]))}
 <h3>Pencapaian bulan ini</h3><p>${new Set(sessions.filter((h) => score(h.rows).done).map((h) => h.day)).size} hari aktif · ${sessions.filter((h) => h.exam).length} tryout selesai · ${new Set(rows.filter((r) => r.ok).map((r) => r.id)).size} soal unik dijawab benar</p>`;
}
export async function toolsPage(r) {
  const p = plus(),
    st = statistics();
  if (r === "catatan")
    return (
      heading("Ruang pribadi", "Saga Notes") +
      action("note", "+ Catatan baru", "btn") +
      search(p.notes.map(noteRow).reverse()) +
      (!p.notes.length
        ? "<p>Tulis konsep, contoh, atau pertanyaan yang ingin kamu ingat.</p>"
        : "")
    );
  if (r === "kartu")
    return heading("Ulang berkala", "Saga Flashcards") + cards();
  if (r === "kesalahan")
    return heading("Tinjau jawaban", "Saga Error Book") + (await errors());
  if (r === "rumus") {
    let lessons = await data("materials/lessons");
    return (
      heading("Laboratorium", "Saga Formula") +
      search(
        [2, 7, 8, 14, 15].map(
          (i) =>
            `<article class="panel searchable"><h3>${topics[i].name}</h3><p><b>${esc(lessons[i].diagram)}</b></p><p>${esc(lessons[i].example)}</p><details><summary>Cara menyelesaikan</summary><p>${esc(lessons[i].solution)}</p></details>${link("baca/" + i, [2, 15].includes(i) ? "Coba simulasi interaktif →" : "Lihat konsep →", "line")}</article>`,
        ),
      )
    );
  }
  if (r === "tantangan")
    return (
      heading("Kebiasaan belajar", "Saga Challenge") +
      `<div class="duo">${[
        ["Hari ini", st.today, user.goal, "latihan/9"],
        ["7 hari terakhir", st.weekDone, user.weekly, "latihan/4"],
      ]
        .map(
          ([h, n, t, k]) =>
            `<div class="panel"><h2>${h} · ${n}/${t}</h2>${bar(n, t)}<p>${n >= t ? "Target tercapai!" : "Jawab " + (t - n) + " soal lagi untuk mencapai target."}</p>${link(k, "Mulai latihan")}</div>`,
        )
        .join("")}</div>` +
      link("profil", "Ubah target →", "text")
    );
  if (r === "ulangan")
    return (
      heading("Prioritas hari ini", "Saga Smart Review") +
      say(
        st.done
          ? "Fokus dulu pada " +
              st.next.name +
              ". Periksa alasan jawabanmu sebelum mengulang soal."
          : "Mulai dengan tes diagnostik untuk menemukan prioritasmu.",
      ) +
      link(
        "kesalahan",
        [...st.last.values()].filter((x) => !x.ok).length +
          " jawaban terakhir keliru · Buka Error Book",
        "line",
      ) +
      link(
        "kartu",
        p.cards.filter((r) => r.due <= day()).length + " kartu untuk diulang",
        "line",
      ) +
      st.ordered
        .slice(0, 3)
        .map((t) =>
          link(
            "latihan/1/" + t.i + "/" + t.s,
            t.name + " · " + t.accuracy + "% benar →",
            "line",
          ),
        )
        .join("") +
      link(
        st.done ? "latihan/5" : "latihan/10",
        st.done ? "Latihan adaptif" : "Saga Diagnostic",
      )
    );
  if (r === "wrapped")
    return (
      heading("Rekap bulanan", "Saga Wrapped") +
      select(
        "Bulan",
        "month",
        Array.from(
          new Set([
            day().slice(0, 7),
            ...user.history.map((h) => h.day.slice(0, 7)),
          ]),
        )
          .sort()
          .reverse(),
      ) +
      '<div id="monthData">' +
      monthView(day().slice(0, 7)) +
      "</div>"
    );
  const s = await data("admissions/sources");
  return (
    heading("Bantuan pendidikan", "Saga Scholarship") +
    `<article class="panel reader"><h2>KIP Kuliah 2027</h2><p>Bantuan untuk calon mahasiswa dengan keterbatasan ekonomi dan potensi akademik. Prioritas kebijakan 2027 mencakup penerima PIP pendidikan menengah dalam DTSEN hingga desil 4. Perguruan tinggi tetap melakukan verifikasi setelah seleksi.</p><h3>Alur pendaftaran</h3><ol><li>Daftar melalui portal resmi KIP Kuliah.</li><li>Lengkapi data di portal dan pilih jalur seleksi.</li><li>Periksa kembali dan lakukan finalisasi. Ikuti prosedur verifikasi kampus.</li></ol><p>Tenggat 2027 belum terkonfirmasi dalam sumber yang diperiksa pada 18 Desember 2026. Cek jadwal di portal.</p><a class="btn" href="${s.kip.url}">Portal KIP Kuliah ↗</a><a class="line" href="${s.kip27.url}">Kebijakan resmi 2027 (PDF) ↗</a></article>`
  );
}
function filterErrors() {
  document.querySelectorAll("[data-err]").forEach((el) => {
    el.hidden = ["Topic", "Level", "Reason", "State"].some((k) => {
      const v = $("#err" + k).value;
      return (
        v &&
        v !==
          (k === "Reason"
            ? el.querySelector("select").value
            : el.dataset[k.toLowerCase()])
      );
    });
  });
}
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id === "searchExtra")
    document
      .querySelectorAll(".searchable")
      .forEach(
        (el) =>
          (el.hidden = !el.textContent
            .toLowerCase()
            .includes(t.value.toLowerCase())),
      );
  if (t.id === "month") $("#monthData").innerHTML = monthView(t.value);
  if (t.dataset.reason) {
    plus().reasons[t.dataset.reason] = t.value;
    save();
  }
  if (t.id.startsWith("err") || t.dataset.reason) filterErrors();
});
export async function toolsAction(a, k) {
  const p = plus();
  if (a === "calendar") {
    const plan = user.plans[k],
      date = plan.date.replaceAll("-", "");
    const stamp =
      new Date().toISOString().replaceAll(/[-:]/g, "").split(".")[0] + "Z";
    const body = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//SagaToEdu//Planner//ID",
      "BEGIN:VEVENT",
      "UID:" + date + "-" + plan.topic + "-" + k + "@sagatostore.my.id",
      "DTSTAMP:" + stamp,
      "DTSTART:" + date + "T160000",
      "DTEND:" + date + "T163000",
      "SUMMARY:SagaToEdu - " + topics[plan.topic].name,
      "BEGIN:VALARM",
      "TRIGGER:-PT15M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Sesi belajar",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    download("SagaToEdu-" + date + ".ics", body, "text/calendar");
    return toast(
      "Impor ke kalender untuk pengingat pukul 15.45 waktu setempat.",
    );
  }
  if (a === "note") return noteEditor(k);
  if (a === "saveNote") {
    const r = {
      date: day(),
      topic: $("#topicNote").value,
      title: $("#titleNote").value.trim(),
      body: $("#bodyNote").value.trim(),
      tag: $("#tagNote").value,
    };
    if (!r.title || !r.body) return toast("Isi judul dan catatan.");
    if (k) p.notes[k] = r;
    else p.notes.push(r);
  } else if (a === "deleteNote" || a === "deleteCard") {
    if (!confirm("Hapus dari koleksi?")) return;
    p[a === "deleteNote" ? "notes" : "cards"].splice(+k, 1);
  } else if (a === "lessonCards" || a === "newCard") {
    const list =
      a === "newCard"
        ? [[$("#front").value.trim(), $("#back").value.trim()]]
        : (await data("materials/lessons")).map((r) => [r.example, r.solution]);
    for (const [front, back] of list) {
      if (!front || !back) return toast("Isi kedua sisi kartu.");
      if (!p.cards.some((c) => c.front === front))
        p.cards.push({ front, back, due: day(), interval: 0 });
    }
  } else if (a === "remember" || a === "forget") {
    const c = p.cards[k];
    c.interval = a === "remember" ? Math.min(365, (c.interval || 1) * 2) : 1;
    c.due = day(c.interval);
  } else if (a === "report") {
    let [, i, j] = location.hash.split("/"),
      q = user.active;
    const id = location.hash.startsWith("#sesi")
      ? q.ids[q.pos]
      : user.history[i].rows[j].id;
    return modal(
      "<h2>Laporkan soal " +
        esc(id) +
        "</h2><p>Simpan catatan koreksi lokal lalu unduh untuk dibagikan ke pengelola. Jangan sertakan data pribadi.</p>" +
        field("Temuan", "issue", "", 'maxlength="2000"') +
        action("sendReport:" + id, "Simpan & unduh", "btn"),
    );
  } else if (a === "sendReport") {
    let r = { id: k, date: day(), text: $("#issue").value.trim() };
    if (!r.text) return toast("Tulis temuanmu.");
    p.reports.push(r);
    download("SagaToEdu-" + k + ".txt", r.id + " · " + r.date + "\n" + r.text);
    save();
    $("dialog").close();
    return;
  } else return;
  save();
  redraw();
}
