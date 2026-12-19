const paths = {
  audio: "M2 9h4l6-5v16l-6-5H2zM16 8q4 4 0 8M19 4q7 8 0 16",
  down: "M6 9l6 6 6-6",
  home: "M3 10L12 3l9 7v11h-6v-7H9v7H3Z",
  campus: "M2 9L12 3l10 6H2M5 12v6M10 12v6M15 12v6M20 12v6M2 21h20",
  chart: "M3 3v18h18M7 16l4-6 4 3 6-8",

  arrow: "M4 12h16m-7-7 7 7-7 7",
  back: "M20 12H4m7-7-7 7 7 7",
  play: "M10 8l6 4-6 4z M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0",
  moon: "M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  cap: "M1 9l11-5 11 5-11 5zM5 11v5q7 6 14 0v-5m3-1v7",
  menu: "M3 6h18M3 12h18M3 18h18",
  x: "M5 5l14 14M19 5 5 19",
  check: "M4 12l5 5L20 6",
  save: "M5 3h14v18l-7-5-7 5z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  book: "M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15",
  flag: "M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-6 8-6t8 6",
  spark: "M10 3Q10 12 1 12Q10 12 10 22Q10 12 19 12Q10 12 10 3M19 1v6m-3-3h6",
};
export const icon = (name) =>
  `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
export const logo = `<a href="#beranda" class="logo"><img width="43" height="42" alt="" src="./assets/illustrations/logo.svg">Saga<span>ToEdu</span></a>`;
export const art = await fetch("./assets/mascot/saga.svg").then((r) =>
  r.text(),
);
export const saga = (state = "idle") =>
  `<button class="saga ${state}" aria-label="Buka panduan Profesor Saga" data-do="help">${(state === "walking" ? art.replace("1240 1270", "1240 1520") : art).replace("</text>\n</svg>", ({ math: "π", confused: "?", surprised: "!", celebrate: "★", results: "✓", encourage: "♥", waiting: "…" }[state] || "") + "</text>\n</svg>")}</button>`;
export const scenery = `<div class="scenery"></div><svg class="wave" viewBox="0 0 1600 100" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 34C201 90 439 42 687 60S1065 102 1301 57Q1470 18 1600 40V100H0"/></svg>`;
export const objects = `<svg aria-hidden="true" viewBox="0 0 600 540" class="objects">
<g fill="none" stroke="#5685ef" stroke-width="2.3"><path stroke-dasharray="7 7" d="M18 221C36 156 95 189 72 212C51 234 6 172 102 107" opacity=".68"/>
<g class="fly"><path fill="#6498ff" d="M65 93L166 56L117 139L101 108L78 123L84 104Z"/><path fill="#eaf6ff" d="M65 93L166 56L85 104Z"/><path fill="#3157d7" d="M78 123L86 103L166 56L101 108Z"/></g>
<g transform="translate(525 87) rotate(27)" opacity=".65"><ellipse rx="45" ry="16"/><ellipse rx="45" ry="16" transform="rotate(60)"/><ellipse rx="45" ry="16" transform="rotate(120)"/><circle r="5" fill="#5685ef"/></g></g>
<g fill="#ffb821" class="stars"><path id="star" d="M0-18Q2-2 14 0Q2 2 0 18Q-2 2-14 0Q-2-2 0-18" transform="translate(193 140)"/><path d="M467 135q2 14 12 15-10 1-12 15-2-14-12-15 10-1 12-15M46 369q2 17 14 18-12 1-14 18-2-17-14-18 12-1 14-18M558 306q2 10 10 12-8 2-10 12-2-10-10-12 8-2 10-12"/></g>
<g font-family="Georgia,serif" font-style="italic" font-weight="bold" fill="#568bed" opacity=".85"><text font-size="40" transform="translate(51 314) rotate(-15)">π</text><text font-size="29" transform="translate(522 357) rotate(12)">x²</text><text font-size="23" transform="translate(385 66) rotate(11)">√x</text></g></svg>`;
const designs = [
  `<path fill="#96b8ff" d="M53 16C42 5 27 12 26 25Q8 26 11 46C0 56 7 74 18 74Q23 94 44 85L54 78Z"/><path fill="#608eff" d="M54 17C64 3 80 14 79 26Q97 27 94 46C106 56 97 74 88 74Q80 92 65 86L54 79Z"/><path d="M26 25q-2 9 8 12M11 46q9-6 16 4M18 74q12 0 13-11l9 3M54 52q-12-2-10-13M79 26q1 11-10 11M94 46q-12 0-14 8M88 74q-16-1-18-13M54 56q12-4 11-11"/>`,
  `<path fill="#9e7af8" d="M4 29Q28 17 52 37Q77 17 100 29V88Q75 77 52 95Q25 76 4 88Z"/><path fill="white" d="M10 17Q33 13 52 30Q72 13 94 17V77Q71 72 52 88Q32 72 10 77Z"/><path d="M52 30V88M20 32l21 6M20 46l21 6M20 60l21 6M63 38l21-6M63 52l21-6M63 66l16-5"/>`,
  `<rect x="15" y="13" width="63" height="80" rx="9" fill="#fff"/><path d="M26 31H61M26 44H57M26 57H43M26 71H40"/><path fill="#ffca49" d="M49 81L53 63L86 15Q92 7 101 23L67 70Z"/><path d="M53 63L67 70M79 24L93 33"/>`,
  `<rect x="20" y="6" width="65" height="90" rx="10" fill="#54d5ba"/><rect x="29" y="16" width="47" height="22" rx="4" fill="white"/><path d="M32 55H46M39 48V62M59 55H73M33 73L44 84M44 73L33 84M59 75H73M59 82H73"/>`,
  `<path fill="white" d="M35 10H70V20H64V42L94 82Q96 93 84 93H19Q7 93 10 82L41 42V20H35Z"/><path fill="#ff8995" d="M29 60Q40 54 52 60T76 59L94 82Q96 93 84 93H19Q7 93 10 82Z"/><circle cx="44" cy="72" r="4" fill="white"/>`,
  `<path fill="white" d="M9 17H94V75H57L34 95V75H9Z"/><text x="16" y="60" font-size="40" stroke="none" fill="currentColor" font-weight="800">Aa</text>`,
  `<path fill="#ffad66" d="M10 90L48 9L98 90Z"/><path fill="white" d="M36 73L50 43L68 73Z"/><path d="M22 84l8 6M42 84l8 6M62 84l8 6"/>`,
];
export const subjectArt = (i) =>
  `<svg class="subject-art" viewBox="-4 -4 113 110" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="none">${designs[i]}</svg>`;
