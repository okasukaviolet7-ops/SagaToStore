import { esc, user, save, go, toast, link } from "./core.js";
import { saga, icon } from "./art.js";
export const plus = () => user.plus;
export const fmt = (x, n = 2) =>
  Number.isFinite(x)
    ? x.toLocaleString("id-ID", { maximumFractionDigits: n })
    : "—";
export const action = (name, text, c = "chip") =>
  `<button type="button" class="${c}" data-v="${esc(name)}">${text}</button>`;
export const options = (list, value) =>
  list
    .map((v) => {
      const [k, name] = Array.isArray(v) ? v : [v, v];
      return `<option value="${esc(k)}"${String(value) === String(k) ? " selected" : ""}>${esc(name)}</option>`;
    })
    .join("");
export const select = (title, id, list, value = "", attr = "") =>
  `<label>${title}<select id="${id}" ${attr}>${options(list, value)}</select></label>`;
export const input = (title, id, value = "", attr = "") =>
  `<label>${title}<input id="${id}" value="${esc(value)}" ${attr}></label>`;
export const field = (title, id, value, attr = "") =>
  `<label>${title}<textarea id="${id}" ${attr}>${esc(value)}</textarea></label>`;
export const metric = (title, value, cap = "") =>
  `<div class="metric"><small>${title}</small><strong>${value}</strong><small>${cap}</small></div>`;
export const say = (message, state = "thinking") =>
  `<div class="explain">${saga(state)}<div><b>Profesor Saga</b><p class="script">${message}</p>${action("listen", icon("audio") + " Dengarkan", "text")}</div></div>`;
export const exportReport = action("print", "Simpan PDF / cetak", "btn light");
export const bands = (rows) =>
  rows
    .map(
      ([name, x, max, unit = ""]) =>
        `<div class="bands"><span>${esc(name)}</span><span class="track"><i style="--p:${Math.max(0, Math.min(100, (x / (max || 1)) * 100))}%"></i></span><b>${fmt(x)}${x != null ? unit : ""}</b></div>`,
    )
    .join("");
export function download(name, body, type = "text/plain") {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export const redraw = () => document.dispatchEvent(new Event("refreshview"));
