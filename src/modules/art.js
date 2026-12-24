// Print artwork: text/sticker/image layers (shared by the studio, gallery and order ticket)
// and the hero "Maynila sunset" badge.
import { STICKERS } from "../data/stickers.js";
import { INK } from "../data/inks.js";

export const FONTS = {
  display: { name: "Display", family: "'Archivo Variable', Archivo, Impact, sans-serif", weight: 900, stretch: 62, size: 64, lh: 0.9 },
  wide: { name: "Wide", family: "'Archivo Variable', Archivo, sans-serif", weight: 800, stretch: 125, size: 30, lh: 1.05 },
  serif: { name: "Serif", family: "'Fraunces Variable', Georgia, serif", weight: 700, italic: true, size: 50, lh: 1 },
  hand: { name: "Hand", family: "'Caveat Variable', 'Comic Sans MS', cursive", weight: 700, size: 58, lh: 0.95 },
  mono: { name: "Mono", family: "'Space Mono', ui-monospace, monospace", weight: 700, size: 16, lh: 1.25 },
};

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const r1 = (n) => +(+n).toFixed(1);
const r3 = (n) => +(+n).toFixed(3);

export const fontStyle = (f) => `font-stretch:${f.stretch || 100}%;${f.italic ? "font-style:italic;font-variation-settings:'SOFT' 100;" : ""}`;

// Text bends along a circle. Positive curve arches up, negative smiles; |curve| 100 is the tightest.
export function curvePath(curve, size) {
  const r = 50 + (100 - Math.min(100, Math.abs(curve))) * 10;
  const dy = r1(size * 0.34);
  return curve > 0
    ? `M0,${2 * r + dy} A${r},${r} 0 0 1 0,${dy} A${r},${r} 0 0 1 0,${2 * r + dy}`
    : `M0,${-2 * r + dy} A${r},${r} 0 0 0 0,${dy} A${r},${r} 0 0 0 0,${-2 * r + dy}`;
}

function textInner(l, ctx) {
  const f = FONTS[l.font] || FONTS.display;
  const attrs = `font-family="${f.family}" font-weight="${f.weight}" font-size="${f.size}" fill="${l.color}" letter-spacing="${l.spacing || 0}" text-anchor="middle" style="${fontStyle(f)}"`;
  const text = String(l.text ?? "");
  if (l.curve) {
    const pid = `${ctx}-arc-${l.id}`;
    return `<path id="${pid}" d="${curvePath(l.curve, f.size)}" fill="none"/><text ${attrs}><textPath href="#${pid}" startOffset="50%">${esc(text.replace(/\n/g, " "))}</textPath></text>`;
  }
  const lines = text.split("\n");
  const lh = f.size * f.lh;
  const y0 = -((lines.length - 1) * lh) / 2 + f.size * 0.34;
  return `<text ${attrs}>${lines.map((s, i) => `<tspan x="0" y="${r1(y0 + i * lh)}">${esc(s) || " "}</tspan>`).join("")}</text>`;
}

export const layerTransform = (l) => `translate(${r1(l.x)} ${r1(l.y)}) rotate(${r1(l.rotate || 0)}) scale(${r3(l.scale || 1)})`;

export function layerInner(l, ctx = "p") {
  if (l.type === "text") return textInner(l, ctx);
  if (l.type === "sticker") return (STICKERS[l.key] || STICKERS.star).svg;
  if (l.type === "image") return `<image href="${l.src}" x="${r1(-l.w / 2)}" y="${r1(-l.h / 2)}" width="${r1(l.w)}" height="${r1(l.h)}" preserveAspectRatio="xMidYMid meet"/>`;
  return "";
}

export const renderLayer = (l, ctx = "p") => `<g class="layer" data-id="${l.id}" transform="${layerTransform(l)}">${layerInner(l, ctx)}</g>`;
export const renderLayers = (layers = [], ctx = "p") => layers.map((l) => renderLayer(l, ctx)).join("");

// Distinct inks per side; screen printing needs one screen per ink per location.
export function inksUsed(layers = []) {
  const set = new Set();
  let photo = false;
  for (const l of layers) {
    if (l.type === "text") set.add(String(l.color).toLowerCase());
    else if (l.type === "sticker") (STICKERS[l.key]?.inks || []).forEach((i) => set.add(INK[i].toLowerCase()));
    else if (l.type === "image") photo = true;
  }
  return { count: set.size, photo, list: [...set] };
}

export const layerLabel = (l) =>
  l.type === "text" ? `“${String(l.text).replace(/\n/g, " ").slice(0, 22)}”` : l.type === "sticker" ? STICKERS[l.key]?.name || "Sticker" : l.name || "Image";

/* ---------- hero badge: a Manila Bay sunset with halftone sky ---------- */
export const HERO_PALETTES = [
  { sky: INK.red, dots: INK.pink, sun: INK.mango, sea: INK.blue, wave: INK.sky, ink: INK.itim, title: INK.puti, ring: INK.mango, sub: INK.pink },
  { sky: INK.pink, dots: INK.mango, sun: INK.puti, sea: INK.green, wave: INK.mango, ink: INK.itim, title: INK.mango, ring: INK.pink, sub: INK.puti },
  { sky: INK.blue, dots: INK.sky, sun: INK.mango, sea: INK.red, wave: INK.orange, ink: INK.itim, title: INK.sky, ring: INK.puti, sub: INK.mango },
];

const PALM =
  "M0,0 C2,-14 4,-28 9,-42 L13,-41 C8,-28 6,-14 4,0 Z M11,-42 C1,-50 -11,-48 -17,-40 C-7,-44 3,-44 11,-42 Z M11,-42 C19,-54 31,-52 37,-44 C27,-48 19,-47 11,-42 Z M11,-42 C7,-56 13,-64 21,-62 C15,-58 13,-52 11,-42 Z M11,-42 C3,-46 -3,-38 -5,-30 C-1,-38 5,-42 11,-42 Z M11,-42 C21,-44 27,-36 29,-28 C23,-36 17,-40 11,-42 Z";

export function heroArt(p = HERO_PALETTES[0], uid = "hero", cx = 300, cy = 252) {
  let dots = "";
  for (let y = -56, row = 0; y <= 14; y += 6, row++) {
    const rad = (0.4 + ((y + 56) / 70) * 2.3).toFixed(2);
    for (let x = -60 + (row % 2) * 3; x <= 60; x += 6) dots += `<circle cx="${x}" cy="${y}" r="${rad}"/>`;
  }
  return `<g class="hero-art" transform="translate(${cx} ${cy})">
    <defs><clipPath id="${uid}-disc"><circle r="58"/></clipPath><path id="${uid}-ring" d="M0,66 A66,66 0 1,1 0,-66 A66,66 0 1,1 0,66"/></defs>
    <circle r="76" fill="none" stroke="${p.ring}" stroke-width="3"/>
    <circle r="61" fill="none" stroke="${p.ring}" stroke-width="1.4"/>
    <text font-family="'Space Mono', monospace" font-weight="700" font-size="8.6" fill="${p.ring}"><textPath href="#${uid}-ring" textLength="410" lengthAdjust="spacing">GAWANG MAYNILA • TINTA &amp; TELA • PRINT STUDIO •</textPath></text>
    <g clip-path="url(#${uid}-disc)">
      <rect x="-60" y="-60" width="120" height="120" fill="${p.sky}"/>
      <g fill="${p.dots}">${dots}</g>
      <circle cy="12" r="27" fill="${p.sun}"/>
      <g fill="${p.sky}"><rect x="-30" y="15" width="60" height="2.6"/><rect x="-30" y="21" width="60" height="3.6"/><rect x="-30" y="28" width="60" height="4.6"/></g>
      <rect x="-60" y="34" width="120" height="30" fill="${p.sea}"/>
      <g fill="${p.sun}"><rect x="-20" y="38" width="40" height="2.4" rx="1.2"/><rect x="-14" y="43.5" width="28" height="2.2" rx="1.1"/><rect x="-9" y="48.5" width="18" height="2" rx="1"/><rect x="-5" y="53" width="10" height="1.8" rx=".9"/></g>
      <g fill="none" stroke="${p.wave}" stroke-width="1.6" stroke-linecap="round"><path d="M-56,42 q5,-3 10,0 t10,0"/><path d="M30,47 q5,-3 10,0 t10,0"/><path d="M-44,54 q5,-3 10,0 t10,0"/></g>
      <g fill="${p.ink}"><path d="${PALM}" transform="translate(-44 36) scale(.95)"/><path d="${PALM}" transform="translate(44 36) scale(-.78 .78)"/></g>
    </g>
    <text y="122" text-anchor="middle" font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" font-size="50" style="font-stretch:62%" letter-spacing="1" fill="${p.title}">MAYNILA</text>
    <text y="141" text-anchor="middle" font-family="'Fraunces Variable', Georgia, serif" font-weight="600" font-size="14" fill="${p.sub}" style="font-style:italic;font-variation-settings:'SOFT' 100">sunset sa baywalk</text>
  </g>`;
}
