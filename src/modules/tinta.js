// 02 Tinta: macro "close-up" swatches per print method, method picking, the wash test and stat counters.
import { INK } from "../data/inks.js";
import { store } from "../store.js";
import { $, $$, countTo, fillRange, onceVisible } from "./ui.js";
import { gsap, reduced } from "./motion.js";
import { rng } from "../lib/random.js";

// Jersey knit at macro scale: two tilted loops per stitch. With a base it's fabric; without, it's a texture overlay for ink.
const knitPattern = (id, { base = "none", gap, outline = "rgba(0,0,0,.4)", hi = "rgba(255,255,255,.14)" } = {}) => {
  const leg = (cx, deg) => `<ellipse cx="${cx}" cy="7" rx="3" ry="6.5" transform="rotate(${deg} ${cx} 7)"/>`;
  const shine = (cx, deg) => `<ellipse cx="${cx}" cy="5.4" rx="1" ry="3.3" transform="rotate(${deg} ${cx} 7)"/>`;
  return `<pattern id="${id}" width="12" height="14" patternUnits="userSpaceOnUse">
    ${gap ? `<rect width="12" height="14" fill="${gap}"/>` : ""}
    <g fill="${base}" stroke="${outline}" stroke-width=".8">${leg(3.5, -20)}${leg(8.5, 20)}</g>
    <g fill="${hi}">${shine(3.1, -20)}${shine(8.9, 20)}</g>
  </pattern>`;
};

// Thick, opaque spot inks sitting on top of a black knit, with raised edges.
const screenSwatch = () => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>${knitPattern("mk-s-knit", { base: "#2a2825", gap: "#0d0c0b", outline: "rgba(0,0,0,.55)", hi: "rgba(255,255,255,.1)" })}${knitPattern("mk-s-ink", { outline: "rgba(0,0,0,.16)", hi: "rgba(255,255,255,.08)" })}</defs>
  <rect width="320" height="200" fill="url(#mk-s-knit)"/>
  <g transform="translate(-10 6)">
    <circle cx="214" cy="96" r="92" fill="rgba(0,0,0,.55)" transform="translate(4 6)"/>
    <circle cx="214" cy="96" r="92" fill="${INK.red}"/>
    <circle cx="214" cy="96" r="92" fill="url(#mk-s-ink)"/>
    <path d="M140,40 A92,92 0 0 1 286,30" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/>
    <text x="38" y="168" font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" font-size="170" style="font-stretch:62%" fill="rgba(0,0,0,.6)" transform="translate(4 6)">INK</text>
    <text x="38" y="168" font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" font-size="170" style="font-stretch:62%" fill="${INK.mango}">INK</text>
    <text x="38" y="168" font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" font-size="170" style="font-stretch:62%" fill="url(#mk-s-ink)">INK</text>
    <text x="37" y="167" font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" font-size="170" style="font-stretch:62%" fill="none" stroke="rgba(255,255,255,.42)" stroke-width="1.6">INK</text>
  </g>
</svg>`;

// Full-colour film: smooth gradients, hairline detail and a slight gloss.
const dtfSwatch = () => {
  const rings = Array.from({ length: 11 }, (_, i) => `<circle cx="196" cy="104" r="${18 + i * 7}" fill="none" stroke="rgba(255,255,255,.5)" stroke-width=".7"/>`).join("");
  return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    ${knitPattern("mk-d-knit", { base: "#26355a", gap: "#10182c", outline: "rgba(0,0,0,.5)", hi: "rgba(255,255,255,.1)" })}
    <linearGradient id="mk-d-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK.pink}"/><stop offset=".45" stop-color="${INK.red}"/><stop offset=".75" stop-color="${INK.orange}"/><stop offset="1" stop-color="${INK.mango}"/></linearGradient>
    <linearGradient id="mk-d-gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="320" height="200" fill="url(#mk-d-knit)"/>
  <circle cx="196" cy="104" r="100" fill="rgba(0,0,0,.4)" transform="translate(2 4)"/>
  <circle cx="196" cy="104" r="100" fill="#fff"/>
  <circle cx="196" cy="104" r="97" fill="url(#mk-d-sun)"/>
  ${rings}
  <path d="M96,124 Q140,104 180,122 T290,116 L300,210 L90,210 Z" fill="${INK.blue}"/>
  <path d="M96,138 Q140,120 180,136 T296,130" fill="none" stroke="${INK.sky}" stroke-width="1.2"/>
  <path d="M96,150 Q140,134 180,148 T296,142" fill="none" stroke="${INK.sky}" stroke-width=".8"/>
  <circle cx="196" cy="104" r="100" fill="url(#mk-d-gloss)"/>
  <text x="24" y="42" font-family="'Space Mono', monospace" font-weight="700" font-size="11" fill="${INK.mango}" letter-spacing="2">CMYK + WHITE</text>
  <text x="24" y="58" font-family="'Space Mono', monospace" font-size="9" fill="rgba(255,255,255,.7)" letter-spacing="1">0.2 mm hairlines</text>
</svg>`;
};

// Water-based ink soaked into white cotton: soft edges, knit showing through.
const dtgSwatch = () => `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    ${knitPattern("mk-g-knit", { outline: "rgba(70,58,40,.42)", hi: "rgba(255,255,255,.4)" })}
    ${knitPattern("mk-g-base", { base: "#f7f5ef", gap: "#d6d0c3", outline: "rgba(70,58,40,.3)", hi: "rgba(255,255,255,.6)" })}
    <linearGradient id="mk-g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK.sky}"/><stop offset="1" stop-color="#f4d9c6"/></linearGradient>
    <radialGradient id="mk-g-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3c4"/><stop offset=".6" stop-color="${INK.mango}"/><stop offset="1" stop-color="${INK.mango}" stop-opacity="0"/></radialGradient>
    <linearGradient id="mk-g-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ea37a"/><stop offset="1" stop-color="${INK.green}"/></linearGradient>
    <filter id="mk-g-soft"><feGaussianBlur stdDeviation="0.9"/></filter>
  </defs>
  <rect width="320" height="200" fill="url(#mk-g-base)"/>
  <g filter="url(#mk-g-soft)" opacity=".9">
    <rect x="20" y="16" width="280" height="168" rx="6" fill="url(#mk-g-sky)"/>
    <circle cx="214" cy="84" r="48" fill="url(#mk-g-sun)"/>
    <path d="M20,150 Q90,96 160,136 T300,120 L300,184 L20,184 Z" fill="url(#mk-g-hill)"/>
    <path d="M20,166 Q110,128 190,160 T300,150 L300,184 L20,184 Z" fill="#2f6b4c"/>
  </g>
  <rect width="320" height="200" fill="url(#mk-g-knit)"/>
</svg>`;

/* ---------- wash test ---------- */
function washSvg(key, typical) {
  const r = rng(typical ? 77 : 78);
  let cracks = "";
  if (typical) {
    for (let i = 0; i < 46; i++) {
      let x = 36 + r() * 228;
      let y = 30 + r() * 246;
      let a = r() * Math.PI * 2;
      let d = `M${x.toFixed(1)},${y.toFixed(1)}`;
      const n = 4 + Math.floor(r() * 6);
      for (let s = 0; s < n; s++) {
        a += (r() - 0.5) * 1.3;
        x += Math.cos(a) * (5 + r() * 11);
        y += Math.sin(a) * (5 + r() * 11);
        d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
      }
      cracks += `<path d="${d}" stroke-width="${(0.9 + r() * 1.5).toFixed(2)}"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const cx = 50 + r() * 200, cy = 40 + r() * 230, s = 3 + r() * 6;
      cracks += `<path d="M${cx},${cy} l${s},${-s * 0.4} l${s * 0.6},${s} l${-s * 1.2},${s * 0.5} Z" fill="#1d1c1a" stroke="none"/>`;
    }
  }
  const pills = Array.from({ length: 70 }, () => `<circle cx="${(r() * 300).toFixed(1)}" cy="${(r() * 300).toFixed(1)}" r="${(0.6 + r() * 1.4).toFixed(2)}"/>`).join("");
  const font = `font-family="'Archivo Variable', Impact, sans-serif" font-weight="900" style="font-stretch:62%" text-anchor="middle"`;
  return `<svg viewBox="0 0 300 300" aria-hidden="true">
    <defs>
      <filter id="w-sat-${key}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="1"/></filter>
      <mask id="w-mask-${key}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="300" style="mask-type:alpha"><use href="#w-art-${key}"/></mask>
    </defs>
    <rect width="300" height="300" fill="#1d1c1a"/>
    <rect width="150" height="150" fill="url(#knit)" transform="scale(2)" opacity=".55"/>
    <g id="w-art-${key}" class="w-art" filter="url(#w-sat-${key})">
      <circle cx="150" cy="94" r="62" fill="${INK.mango}"/>
      <g fill="#1d1c1a"><rect x="86" y="104" width="128" height="5"/><rect x="86" y="118" width="128" height="7"/><rect x="86" y="134" width="128" height="9"/></g>
      <text x="150" y="196" ${font} font-size="46" fill="${INK.puti}" letter-spacing="2">WALANG</text>
      <text x="150" y="276" ${font} font-size="92" fill="${INK.red}" letter-spacing="1">KUPAS</text>
    </g>
    <g class="w-cracks" mask="url(#w-mask-${key})" fill="none" stroke="#1d1c1a" stroke-linecap="round" stroke-linejoin="round" opacity="0">${cracks}</g>
    <g class="w-pills" fill="rgba(255,255,255,.55)" opacity="0">${pills}</g>
    <rect width="150" height="150" fill="url(#knit)" transform="scale(2)" opacity=".16"/>
  </svg>`;
}

export function initTinta() {
  $$("[data-swatch]").forEach((el) => {
    el.innerHTML = { screen: screenSwatch, dtf: dtfSwatch, dtg: dtgSwatch }[el.dataset.swatch]();
  });

  const methods = $$(".method");
  methods.forEach((m) => onceVisible(m, () => m.classList.add("is-in")));
  $$("[data-pick-method]").forEach((b) => b.addEventListener("click", () => store.set({ method: b.dataset.pickMethod }, "tinta")));
  const syncMethod = (s) => {
    methods.forEach((m) => m.classList.toggle("is-picked", m.dataset.method === s.method));
    $$("[data-pick-method]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.pickMethod === s.method));
  };
  syncMethod(store.get());
  store.on((s, changed) => "method" in changed && syncMethod(s));

  /* wash test */
  const range = $("#wash-range");
  const count = $("#wash-count");
  const wash = $("#wash");
  $("#wash-typical").innerHTML = washSvg("t", true);
  $("#wash-ours").innerHTML = washSvg("o", false);
  const parts = (key) => ({
    sat: $(`#w-sat-${key} feColorMatrix`),
    art: $(`#w-art-${key}`),
    cracks: $(`#wash-${key === "t" ? "typical" : "ours"} .w-cracks`),
    pills: $(`#wash-${key === "t" ? "typical" : "ours"} .w-pills`),
  });
  const T = parts("t");
  const O = parts("o");
  const smooth = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const render = (n) => {
    const p = n / 60;
    T.sat.setAttribute("values", (1 - 0.62 * p).toFixed(3));
    T.art.style.opacity = (1 - 0.4 * p).toFixed(3);
    T.cracks.style.opacity = smooth(0.08, 0.85, p).toFixed(3);
    T.pills.style.opacity = (0.85 * p).toFixed(3);
    O.sat.setAttribute("values", (1 - 0.04 * p).toFixed(3));
    O.art.style.opacity = (1 - 0.03 * p).toFixed(3);
    O.pills.style.opacity = (0.12 * p).toFixed(3);
    count.textContent = Math.round(n);
    range.value = Math.round(n);
    range.setAttribute("aria-valuetext", `${Math.round(n)} washes`);
    fillRange(range);
  };
  render(0);
  let demo;
  let wobble;
  range.addEventListener("input", () => {
    demo?.kill();
    render(+range.value);
    clearTimeout(wobble);
    wash.classList.add("is-washing");
    wobble = setTimeout(() => wash.classList.remove("is-washing"), 300);
  });
  onceVisible(wash, () => {
    if (reduced) return render(50);
    const o = { n: 0 };
    demo = gsap.to(o, { n: 50, duration: 2.8, ease: "power1.inOut", delay: 0.3, onUpdate: () => render(o.n) });
  }, "0px 0px -30% 0px");

  /* stat counters */
  $$("[data-count]").forEach((el) => {
    const to = +el.dataset.count;
    el.textContent = reduced ? to : "0";
    el.dataset.v = 0;
    onceVisible(el, () => countTo(el, to, (n) => Math.round(n), 1.6));
  });
}
