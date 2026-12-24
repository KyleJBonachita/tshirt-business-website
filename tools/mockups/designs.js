// BAID Drop 01 artwork, drawn in shirt coordinates (600 x 600 viewBox).
// Print area: x 209–391; front y 158–400, back y 124–366. Left-chest hits sit around (372, 192).

export const SHADES = {
  gabii: { id: "gabii", name: "Gabii", en: "Night", hex: "#18191c", dark: true },
  puti: { id: "puti", name: "Puti", en: "White", hex: "#f4f3ef" },
  balas: { id: "balas", name: "Balas", en: "Sand", hex: "#e3d6bb" },
  gabon: { id: "gabon", name: "Gabon", en: "Fog", hex: "#b4b5b2", heather: true },
  lawod: { id: "lawod", name: "Lawod", en: "Deep sea", hex: "#1d2945", dark: true },
  uling: { id: "uling", name: "Uling", en: "Washed coal", hex: "#3c3d40", dark: true },
};

const LIGHT = "#f2f2ee";
const DARK = "#151618";
export const ACCENT = { core: "#ff6b2c", likha: "#ff6b2c", suri: "#33e1b0", lutas: "#ff4d5e" };

const F = {
  display: "'Unbounded Variable', sans-serif",
  sans: "'Geist Variable', sans-serif",
  mono: "'Geist Mono Variable', monospace",
};
const t = (x, y, s, { size = 10, font = "sans", weight = 500, fill = DARK, ls = 0, anchor = "middle", op = 1 } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${F[font]}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" fill="${fill}" opacity="${op}">${s}</text>`;

// The master mark: a whetstone cut by a code slash, with three sparks.
export function emblem(cx, cy, size, ink, bg) {
  const k = size / 100;
  return `<g transform="translate(${cx} ${cy}) scale(${k})">
    <g transform="rotate(-18)">
      <rect x="-46" y="-17" width="92" height="34" rx="15" fill="none" stroke="${ink}" stroke-width="7"/>
      <path d="M-30,5 H30" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>
    </g>
    <g fill="${ink}" stroke="${bg}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">
      <path d="M-9,-42 L6,-42 L-12,42 L-27,42 Z"/>
      <path d="M14,-42 L29,-42 L11,42 L-4,42 Z"/>
    </g>
    <path d="M36,-34 l9,-9 M42,-22 l12,-2 M27,-44 l2,-12" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"/>
  </g>`;
}

const inkFor = (shade) => (SHADES[shade].dark ? LIGHT : DARK);

/* ---------- CORE T-V1 · "Baid" ---------- */
function core(shade, side) {
  const ink = inkFor(shade);
  const bg = SHADES[shade].hex;
  if (side === "front") return `${emblem(372, 188, 30, ink, bg)}${t(372, 214, "BAID™", { size: 7.5, font: "display", weight: 800, fill: ink, ls: 0.6 })}`;
  return `
    ${t(300, 212, "BAID", { size: 52, font: "display", weight: 900, fill: ink, ls: 1 })}
    ${t(300, 234, "/ba·id/ · verb · Bisaya", { size: 8.6, font: "mono", weight: 500, fill: ACCENT.core })}
    ${t(300, 252, "to sharpen; to hone.", { size: 12.5, weight: 500, fill: ink })}
    <line x1="246" x2="354" y1="266" y2="266" stroke="${ink}" stroke-width="1.1" opacity=".45"/>
    ${t(300, 284, "BUILD · AUTOMATE", { size: 8.4, font: "mono", weight: 600, fill: ink, ls: 1.6 })}
    ${t(300, 298, "ITERATE · DEPLOY", { size: 8.4, font: "mono", weight: 600, fill: ink, ls: 1.6 })}
    ${emblem(300, 328, 32, ink, bg)}
    ${t(300, 360, "SIQUIJOR × NEGROS ORIENTAL", { size: 6.4, font: "mono", weight: 500, fill: ink, ls: 1.4, op: 0.8 })}`;
}

/* ---------- LIKHA T-V1 · "Hello, Kalibutan" ---------- */
function likha(shade, side) {
  const ink = inkFor(shade);
  const bg = SHADES[shade].hex;
  const a = ACCENT.likha;
  if (side === "front") return `${t(372, 190, "BAID // LIKHA", { size: 8.4, font: "mono", weight: 600, fill: ink })}${t(372, 202, "T-V1", { size: 6.5, font: "mono", weight: 600, fill: a })}`;
  let dots = "";
  for (let x = 214; x <= 386; x += 10) for (let y = 136; y <= 356; y += 10) dots += `<circle cx="${x}" cy="${y}" r=".9"/>`;
  const sel = "#4c8dff";
  const handle = (x, y) => `<rect x="${x - 2}" y="${y - 2}" width="4" height="4" fill="${bg}" stroke="${sel}" stroke-width="1"/>`;
  return `
    <g fill="${ink}" opacity=".2">${dots}</g>
    <rect x="216" y="150" width="168" height="118" rx="7" fill="${bg}" stroke="${ink}" stroke-width="2"/>
    <path d="M216,166 H384" stroke="${ink}" stroke-width="1.5"/>
    <circle cx="226" cy="158" r="2.6" fill="${a}"/><circle cx="234" cy="158" r="2.6" fill="${ink}" opacity=".45"/><circle cx="242" cy="158" r="2.6" fill="${ink}" opacity=".45"/>
    <rect x="252" y="153.5" width="118" height="9" rx="4.5" fill="none" stroke="${ink}" stroke-width="1.1" opacity=".7"/>
    ${t(259, 160.2, "kalibutan.dev", { size: 5.6, font: "mono", fill: ink, anchor: "start", op: 0.75 })}
    ${t(300, 201, "Hello, Kalibutan", { size: 14.2, font: "display", weight: 800, fill: a })}
    <rect x="229" y="188" width="142" height="19" fill="none" stroke="${sel}" stroke-width="1"/>
    ${handle(229, 188)}${handle(371, 188)}${handle(229, 207)}${handle(371, 207)}
    <rect x="229" y="217" width="58" height="40" fill="none" stroke="${ink}" stroke-width="1.2"/>
    <path d="M229,217 L287,257 M287,217 L229,257" stroke="${ink}" stroke-width=".7" opacity=".45"/>
    <g fill="${ink}" opacity=".55"><rect x="296" y="219" width="76" height="4.6" rx="2"/><rect x="296" y="228" width="62" height="4.6" rx="2"/><rect x="296" y="237" width="70" height="4.6" rx="2"/></g>
    <rect x="296" y="246" width="36" height="11" rx="5.5" fill="${a}"/>
    ${t(314, 253.6, "himo", { size: 5.8, font: "mono", weight: 600, fill: SHADES[shade].dark ? DARK : bg })}
    <path d="M344,246 l0,14 l3.6,-3.4 l2.6,5.6 l2.4,-1.1 l-2.6,-5.5 l5,-0.2 z" fill="${ink}" stroke="${bg}" stroke-width="1" stroke-linejoin="round"/>
    ${t(300, 292, `<tspan fill="${a}">//</tspan> himo una, ayo-a unya`, { size: 9, font: "mono", weight: 500, fill: ink })}
    ${t(300, 305, "make it first, fix it later", { size: 7.6, fill: ink, op: 0.7 })}
    ${t(300, 336, "LIKHA SERIES 01", { size: 7, font: "mono", weight: 600, fill: ink, ls: 2.4 })}
    ${t(300, 348, "T-V1", { size: 6.2, font: "mono", weight: 600, fill: a })}`;
}

/* ---------- SURI T-V1 · "Susiha Una" ---------- */
function suri(shade, side) {
  const ink = LIGHT;
  const a = ACCENT.suri;
  const darkShirt = SHADES[shade].dark;
  if (side === "front") {
    const fg = inkFor(shade);
    return `<g transform="translate(348 189)" fill="none" stroke="${fg}" stroke-width="1.1"><circle r="6"/><circle r="2.6"/><path d="M-8,0 H8 M0,-8 V8"/></g>${t(380, 192.5, "SURI SPEC 01", { size: 7.4, font: "mono", weight: 600, fill: fg, anchor: "middle" })}`;
  }
  const panel = darkShirt ? "#0e1115" : "#16191e";
  const dim = darkShirt ? "#2a3038" : "#2f353e";
  const row = (y, tag, color, rest) => `<text x="222" y="${y}" font-family="${F.mono}" font-size="8" font-weight="500" fill="${ink}"><tspan fill="${color}">${tag}</tspan>${rest}</text>`;
  return `
    <rect x="212" y="142" width="176" height="152" rx="7" fill="${panel}" stroke="${dim}" stroke-width="1.2"/>
    <path d="M212,156 H388" stroke="${dim}" stroke-width="1.2"/>
    ${t(222, 152, "suri@baid: ~/kinabuhi", { size: 6, font: "mono", fill: ink, anchor: "start", op: 0.7 })}
    <circle cx="370" cy="149" r="2.2" fill="${dim}"/><circle cx="378" cy="149" r="2.2" fill="${dim}"/>
    ${t(222, 174, `<tspan fill="${a}">$</tspan> suri --scan ./kinabuhi`, { size: 8, font: "mono", fill: ink, anchor: "start" })}
    ${row(190, "[ OK ]", a, " kape ....... puno")}
    ${row(204, "[ OK ]", a, " wifi ....... kusog")}
    ${row(218, "[WARN]", "#ffb020", " tulog ...... kulang")}
    ${row(232, "[FAIL]", ACCENT.lutas, " deadline ... ugma na")}
    ${t(222, 252, "&gt; 1 issue found. susiha una.", { size: 8, font: "mono", fill: ink, anchor: "start" })}
    <rect x="222" y="261" width="6" height="10" fill="${a}"/>
    <g transform="translate(300 324)" fill="none" stroke="${darkShirt ? ink : "#1d2127"}" stroke-width="1" opacity=".55">
      <circle r="25"/><circle r="16"/><circle r="7"/><path d="M-30,0 H30 M0,-30 V30"/>
    </g>
    <path d="M300,324 L300,299 A25,25 0 0 1 321.6,311.5 Z" fill="${a}" opacity=".35"/>
    <circle cx="312" cy="312" r="2.2" fill="${a}"/><circle cx="287" cy="335" r="1.8" fill="${a}"/>
    ${t(300, 362, "SUSIHA UNA · CHECK IT FIRST", { size: 6.4, font: "mono", weight: 600, fill: darkShirt ? ink : DARK, ls: 1.4 })}`;
}

/* ---------- LUTAS T-V1 · "Sulbad sa Kaadlawon" ---------- */
function lutas(shade, side) {
  const ink = inkFor(shade);
  const a = ACCENT.lutas;
  if (side === "front") return `<g filter="url(#f-distress)">${t(372, 192, "200 OK", { size: 10, font: "mono", weight: 700, fill: ink })}${t(372, 203, "03:14", { size: 6.5, font: "mono", weight: 600, fill: a })}</g>`;
  return `<g filter="url(#f-distress)">
    ${t(300, 200, "LUTAS.", { size: 35, font: "display", weight: 900, fill: ink, ls: 0.5 })}
    ${t(300, 220, "sulbad sa kaadlawon", { size: 11, weight: 600, fill: a })}
    <line x1="240" x2="360" y1="234" y2="234" stroke="${ink}" stroke-width="1.2" opacity=".5"/>
    ${t(300, 296, "200", { size: 70, font: "display", weight: 900, fill: "none", op: 0.55 }).replace('fill="none"', `fill="none" stroke="${ink}" stroke-width="1.6"`)}
    ${t(300, 318, "HTTP/1.1 200 OK", { size: 8.6, font: "mono", weight: 700, fill: ink })}
    ${t(300, 331, "03:14:07 AM · deploy #241 · passed", { size: 6.6, font: "mono", weight: 500, fill: ink, op: 0.8 })}
    ${t(300, 348, "it works sa akong makina.", { size: 9.2, weight: 500, fill: ink })}
    ${t(300, 363, "LUTAS UNIT 01", { size: 6.6, font: "mono", weight: 600, fill: a, ls: 2.2 })}
  </g>`;
}

export const PRODUCTS = [
  { id: "core-t-v1", fit: "regular", art: core, shades: ["gabii", "puti"], label: ["BAID™", "M · 100% COTTON", "ba·id · to sharpen"] },
  { id: "likha-t-v1", fit: "boxy", art: likha, shades: ["balas", "gabii"], label: ["BAID™ — LIKHA", "li·kha · creation", "bisaya: himo · T-V1"] },
  { id: "suri-t-v1", fit: "regular", art: suri, shades: ["gabii", "gabon"], label: ["BAID™ — SURI SPEC", "su·ri · to examine", "bisaya: susi · T-V1"] },
  { id: "lutas-t-v1", fit: "regular", art: lutas, shades: ["uling", "lawod"], label: ["BAID™ — LUTAS UNIT", "lu·tas · to solve", "bisaya: sulbad · T-V1"], wash: ["uling"] },
];

export const BLANK_SHADES = ["gabii", "puti", "gabon", "lawod", "balas"];
