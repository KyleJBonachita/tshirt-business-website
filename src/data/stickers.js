// Manila-themed print graphics, drawn in a 120 x 120 box centred on 0,0.
// `inks` lists the palette inks each one uses, so screen-print pricing can count screens.
import { INK } from "./inks.js";

const O = INK.itim;
const pt = (r, a) => `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
const star = (r1, r2, n = 5) => Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? r2 : r1, (i * Math.PI) / n - Math.PI / 2)).join(" ");

const sunRays = Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8 - Math.PI / 2;
  return `<polygon points="${pt(32, a - 0.17)} ${pt(i % 2 ? 50 : 58, a)} ${pt(32, a + 0.17)}"/>`;
}).join("");

const petals = (n, cy, rx, ry, off = 0) =>
  Array.from({ length: n }, (_, i) => `<ellipse cx="0" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${off + (i * 360) / n})"/>`).join("");

const wave = (y) => `M-54,${y} q13.5,-14 27,0 t27,0 t27,0 t27,0`;

export const STICKERS = {
  sun: {
    name: "Araw",
    inks: ["mango", "red", "itim"],
    svg: `<g stroke="${O}" stroke-width="3.5" stroke-linejoin="round" fill="${INK.mango}">${sunRays}<circle r="33"/></g>
      <circle cx="-19" cy="7" r="4.5" fill="${INK.red}"/><circle cx="19" cy="7" r="4.5" fill="${INK.red}"/>
      <circle cx="-11" cy="-5" r="3.8" fill="${O}"/><circle cx="11" cy="-5" r="3.8" fill="${O}"/>
      <path d="M-12,8 Q0,19 12,8" fill="none" stroke="${O}" stroke-width="3.5" stroke-linecap="round"/>`,
  },
  jeepney: {
    name: "Jeepney",
    inks: ["red", "blue", "mango", "sky", "puti", "itim"],
    svg: `<g stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <rect x="-36" y="-45" width="72" height="13" rx="2.5" fill="${INK.puti}"/>
        <path d="M-36,-32 L56,-32 L56,-25 L-40,-25 Z" fill="${INK.blue}"/>
        <path d="M-58,14 L-58,-4 Q-58,-11 -51,-11 L-37,-11 L-33,-25 L54,-25 L54,14 Z" fill="${INK.red}"/>
        <path d="M-58,-1 H54 V5 H-58 Z" fill="${INK.mango}"/>
        <g fill="${INK.sky}"><rect x="-27" y="-21" width="15" height="12" rx="2"/><rect x="-7" y="-21" width="15" height="12" rx="2"/><rect x="13" y="-21" width="15" height="12" rx="2"/><rect x="33" y="-21" width="15" height="12" rx="2"/></g>
        <path d="M-47,-11 L-45,-20 L-40,-18 L-41,-11 Z" fill="${INK.puti}"/>
        <rect x="-63" y="7" width="11" height="8" rx="2" fill="${INK.puti}"/>
        <circle cx="-54" cy="-4" r="3.2" fill="${INK.mango}"/>
        <circle cx="-34" cy="15" r="11.5" fill="${O}"/><circle cx="34" cy="15" r="11.5" fill="${O}"/>
      </g>
      <circle cx="-34" cy="15" r="4.5" fill="${INK.puti}"/><circle cx="34" cy="15" r="4.5" fill="${INK.puti}"/>
      <text x="0" y="-35.5" text-anchor="middle" font-family="'Archivo Variable', sans-serif" font-weight="900" font-size="7.6" style="font-stretch:66%" letter-spacing=".4" fill="${O}">QUIAPO–CUBAO</text>`,
  },
  sampaguita: {
    name: "Sampaguita",
    inks: ["puti", "green", "mango", "itim"],
    svg: `<g stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M-6,18 C-34,6 -54,26 -54,44 C-36,48 -14,40 -6,18 Z" fill="${INK.green}"/>
        <path d="M6,20 C34,10 54,30 52,48 C34,50 12,42 6,20 Z" fill="${INK.green}"/>
        <path d="M-40,38 L-12,24 M38,40 L12,26" fill="none" stroke-width="2"/>
        <g fill="${INK.puti}">${petals(8, -24, 11, 21)}</g>
        <g fill="${INK.puti}">${petals(5, -12, 7, 12, 18)}</g>
        <circle r="7" fill="${INK.mango}"/>
      </g>`,
  },
  mango: {
    name: "Mangga",
    inks: ["mango", "orange", "green", "puti", "itim"],
    svg: `<g stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <path d="M8,-44 C20,-58 42,-56 52,-46 C38,-38 20,-38 8,-44 Z" fill="${INK.green}"/>
        <path d="M2,-40 C4,-46 6,-48 9,-50" fill="none"/>
        <path d="M-32,-14 C-12,-46 34,-42 44,-6 C52,28 22,52 -6,48 C-38,44 -50,10 -32,-14 Z" fill="${INK.mango}"/>
        <path d="M44,-6 C52,28 22,52 -6,48 C20,40 38,22 44,-6 Z" fill="${INK.orange}"/>
      </g>
      <ellipse cx="-14" cy="-8" rx="6" ry="12" transform="rotate(32 -14 -8)" fill="${INK.puti}"/>`,
  },
  palm: {
    name: "Niyog",
    inks: ["orange", "green", "itim"],
    svg: `<g stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <path d="M-10,58 C-6,30 -2,4 6,-22 L15,-20 C8,6 4,30 4,58 Z" fill="${INK.orange}"/>
        <path d="M-6,40 L3,42 M-4,22 L6,24 M-1,4 L9,7" fill="none" stroke-width="2"/>
        <g fill="${INK.green}">
          <path d="M10,-24 C-4,-40 -28,-40 -44,-24 C-26,-30 -8,-28 10,-24 Z"/>
          <path d="M10,-24 C24,-42 46,-42 58,-28 C42,-32 26,-30 10,-24 Z"/>
          <path d="M10,-24 C2,-46 12,-60 26,-60 C18,-50 14,-38 10,-24 Z"/>
          <path d="M10,-24 C-6,-26 -20,-10 -24,6 C-12,-8 0,-18 10,-24 Z"/>
          <path d="M10,-24 C26,-24 38,-8 40,8 C30,-6 20,-16 10,-24 Z"/>
        </g>
        <circle cx="5" cy="-17" r="5" fill="${O}"/><circle cx="15" cy="-15" r="5" fill="${O}"/>
      </g>`,
  },
  kape: {
    name: "Kape",
    inks: ["puti", "red", "itim"],
    svg: `<g stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
        <ellipse cx="0" cy="44" rx="46" ry="8" fill="${INK.puti}"/>
        <path d="M28,-10 C50,-12 52,20 26,20" fill="none" stroke-width="11"/>
        <path d="M28,-10 C50,-12 52,20 26,20" fill="none" stroke="${INK.puti}" stroke-width="4"/>
        <path d="M-36,-20 L36,-20 L30,30 Q28,40 18,40 L-18,40 Q-28,40 -30,30 Z" fill="${INK.puti}"/>
        <path d="M-34.3,-6 L34.3,-6 L31.9,14 L-31.9,14 Z" fill="${INK.red}"/>
        <path d="M-14,-30 C-20,-38 -8,-42 -14,-52 M2,-30 C-4,-38 8,-42 2,-52 M18,-30 C12,-38 24,-42 18,-52" fill="none"/>
      </g>
      <text y="9.5" text-anchor="middle" font-family="'Archivo Variable', sans-serif" font-weight="900" font-size="15" style="font-stretch:70%" letter-spacing="1.5" fill="${INK.puti}">KAPE</text>`,
  },
  halohalo: {
    name: "Halo-halo",
    inks: ["sky", "puti", "mango", "ube", "red", "itim"],
    svg: `<path d="M16,-40 L34,-62" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
      <path d="M-28,-12 L28,-12 L21,52 Q20,58 14,58 L-14,58 Q-20,58 -21,52 Z" fill="${INK.sky}"/>
      <path d="M-27,-10 L27,-10 L24.7,18 L-24.7,18 Z" fill="${INK.puti}"/>
      <path d="M-24.6,18 L24.6,18 L23.3,30 L-23.3,30 Z" fill="${INK.mango}"/>
      <path d="M-23.3,30 L23.3,30 L22.3,40 L-22.3,40 Z" fill="${INK.ube}"/>
      <path d="M-22.3,40 L22.3,40 L21,52 Q20,56 14,56 L-14,56 Q-20,56 -21,52 Z" fill="${INK.red}"/>
      <g fill="${INK.red}"><circle cx="-12" cy="4" r="2.6"/><circle cx="8" cy="9" r="2.6"/><circle cx="14" cy="-2" r="2.2"/><circle cx="-4" cy="12" r="2.2"/></g>
      <g stroke="${O}" stroke-width="3" stroke-linejoin="round">
        <path d="M-28,-12 L28,-12 L21,52 Q20,58 14,58 L-14,58 Q-20,58 -21,52 Z" fill="none"/>
        <path d="M-30,-14 C-36,-30 -22,-42 -6,-40 C6,-52 28,-42 22,-24 C30,-20 30,-12 26,-12 L-28,-12 C-34,-12 -34,-14 -30,-14 Z" fill="${INK.ube}"/>
        <path d="M6,-34 L24,-34 L22,-20 L8,-20 Z" fill="${INK.mango}"/>
        <ellipse cx="13" cy="-37" rx="5" ry="8" transform="rotate(40 13 -37)" fill="${INK.puti}"/>
      </g>
      <path d="M-20,-4 L-16,46" stroke="${INK.puti}" stroke-width="3" stroke-linecap="round" opacity=".9"/>`,
  },
  tara: {
    name: "Tara!",
    inks: ["mango", "itim"],
    svg: `<path d="M-52,-30 Q-52,-44 -38,-44 L38,-44 Q52,-44 52,-30 L52,12 Q52,26 38,26 L-2,26 L-22,46 L-18,26 L-38,26 Q-52,26 -52,12 Z" fill="${INK.mango}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
      <text y="6" text-anchor="middle" font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" font-size="38" style="font-stretch:68%" letter-spacing="1" fill="${O}">TARA!</text>`,
  },
  star: {
    name: "Bituin",
    inks: ["red", "mango", "itim"],
    svg: `<polygon points="${star(56, 24)}" fill="${INK.red}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
      <g stroke="${O}" stroke-width="2.5" stroke-linejoin="round" fill="${INK.mango}">
        <polygon points="${star(13, 4, 4)}" transform="translate(42 -42)"/>
        <polygon points="${star(10, 3, 4)}" transform="translate(-44 36)"/>
      </g>`,
  },
  heart: {
    name: "Puso",
    inks: ["pink", "puti", "itim"],
    svg: `<path d="M0,46 C-30,26 -54,6 -54,-16 C-54,-36 -38,-48 -22,-48 C-11,-48 -4,-42 0,-33 C4,-42 11,-48 22,-48 C38,-48 54,-36 54,-16 C54,6 30,26 0,46 Z" fill="${INK.pink}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M-36,-22 C-36,-32 -28,-37 -20,-36" fill="none" stroke="${INK.puti}" stroke-width="5" stroke-linecap="round"/>`,
  },
  bolt: {
    name: "Kidlat",
    inks: ["mango", "itim"],
    svg: `<polygon points="12,-58 -32,6 -5,6 -14,58 34,-10 7,-10" fill="${INK.mango}" stroke="${O}" stroke-width="3.5" stroke-linejoin="round"/>`,
  },
  smiley: {
    name: "Ngiti",
    inks: ["mango", "itim"],
    svg: `<circle r="48" fill="${INK.mango}" stroke="${O}" stroke-width="3.5"/>
      <ellipse cx="-16" cy="-12" rx="5" ry="9" fill="${O}"/><ellipse cx="16" cy="-12" rx="5" ry="9" fill="${O}"/>
      <path d="M-26,10 Q0,38 26,10" fill="none" stroke="${O}" stroke-width="4.5" stroke-linecap="round"/>`,
  },
  waves: {
    name: "Alon",
    inks: ["blue", "sky", "itim"],
    svg: `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="${O}" stroke-width="13"><path d="${wave(-20)}"/><path d="${wave(2)}"/><path d="${wave(24)}"/></g>
        <path d="${wave(-20)}" stroke="${INK.blue}" stroke-width="6"/>
        <path d="${wave(2)}" stroke="${INK.sky}" stroke-width="6"/>
        <path d="${wave(24)}" stroke="${INK.blue}" stroke-width="6"/>
      </g>`,
  },
};

export const STICKER_KEYS = Object.keys(STICKERS);
