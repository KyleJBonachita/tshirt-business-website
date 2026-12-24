// Vector T-shirt mockups. One silhouette per fit, shaded so prints sit "in" the fabric:
// base colour -> print -> folds, highlights and knit texture on top.
import { COLORS } from "./colors.js";
import { rng } from "./random.js";

export const VB = { w: 600, h: 600 };
export const UNITS_PER_INCH = 15.2;

// Same drawing scale for every fit, so a 12" print looks 12" wide on all three.
const PRINT = { x: 209, y: 158, w: 182, h: 242 };
export const FITS = {
  classic: { N: [238, 70], S: [140, 100], SO: [52, 222], SI: [106, 262], A: [154, 238], H: [156, 530], C1: [152, 330], C2: [158, 440], hem: 536 },
  regular: { N: [236, 70], S: [130, 100], SO: [34, 230], SI: [92, 276], A: [144, 246], H: [144, 528], C1: [141, 340], C2: [146, 450], hem: 534 },
  boxy: { N: [234, 70], S: [108, 116], SO: [20, 262], SI: [90, 304], A: [120, 284], H: [120, 500], C1: [119, 370], C2: [120, 440], hem: 504 },
};

export const printArea = (fit, side = "front") => (side === "back" ? { ...PRINT, y: PRINT.y - 34 } : { ...PRINT });

const R = ([x, y]) => [VB.w - x, y];
const P = ([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`;
const dipCtl = (dip, y0) => (8 * dip - 2 * y0) / 6;
const unit = (p, q) => {
  const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
// Control point pushed outward (positive) or inward (negative) from the middle of p->q.
// The silhouette runs clockwise, so (dy, -dx) always points out of the shirt.
function bulge(p, q, amt) {
  const [ux, uy] = unit(p, q);
  return [(p[0] + q[0]) / 2 + uy * amt, (p[1] + q[1]) / 2 - ux * amt];
}
function offsetLine(p, q, d, trim = 3) {
  const [ux, uy] = unit(p, q);
  const nx = uy, ny = -ux;
  return `M${P([p[0] - nx * d + ux * trim, p[1] - ny * d + uy * trim])} L${P([q[0] - nx * d - ux * trim, q[1] - ny * d - uy * trim])}`;
}

const cache = {};
export function geometry(fit) {
  if (cache[fit]) return cache[fit];
  const { N, S, SO, SI, A, H, C1, C2, hem } = FITS[fit];
  const [Nr, Sr, SOr, SIr, Ar, Hr, C1r, C2r] = [N, S, SO, SI, A, H, C1, C2].map(R);
  const [nx, ny] = N;
  const nxr = Nr[0];
  const backTop = ny - 15;
  const hemCtl = 2 * hem - H[1];

  const body = [
    `M${P(N)}`,
    `C${P([nx + 18, dipCtl(backTop, ny)])} ${P([nxr - 18, dipCtl(backTop, ny)])} ${P(Nr)}`,
    `Q${P(bulge(Nr, Sr, 4))} ${P(Sr)}`,
    `Q${P(bulge(Sr, SOr, 7))} ${P(SOr)}`,
    `Q${P(bulge(SOr, SIr, -2))} ${P(SIr)}`,
    `Q${P(bulge(SIr, Ar, -6))} ${P(Ar)}`,
    `C${P(C1r)} ${P(C2r)} ${P(Hr)}`,
    `Q${P([300, hemCtl])} ${P(H)}`,
    `C${P(C2)} ${P(C1)} ${P(A)}`,
    `Q${P(bulge(A, SI, -6))} ${P(SI)}`,
    `Q${P(bulge(SI, SO, -2))} ${P(SO)}`,
    `Q${P(bulge(SO, S, 7))} ${P(S)}`,
    `Q${P(bulge(S, N, 4))} ${P(N)}Z`,
  ].join(" ");

  // Crew neck: rib band around a darker opening, with the back of the collar showing inside.
  const ix = nx + 12, ixr = nxr - 12;
  const oDip = ny + 52, iDip = ny + 39, biTop = ny - 8;
  const outerBack = `C${P([nx + 18, dipCtl(backTop, ny)])} ${P([nxr - 18, dipCtl(backTop, ny)])} ${P([nxr, ny])}`;
  const outerFront = `C${P([nxr - 4, dipCtl(oDip, ny)])} ${P([nx + 4, dipCtl(oDip, ny)])} ${P([nx, ny])}`;
  const innerBack = `C${P([ix + 14, dipCtl(biTop, ny)])} ${P([ixr - 14, dipCtl(biTop, ny)])} ${P([ixr, ny])}`;
  const innerFront = `C${P([ixr - 3, dipCtl(iDip, ny)])} ${P([ix + 3, dipCtl(iDip, ny)])} ${P([ix, ny])}`;
  const hole = `M${P([ix, ny])} ${innerBack} ${innerFront}Z`;
  const band = `M${P([nx, ny])} ${outerBack} ${outerFront}Z ${hole}`;
  const stitch = `M${P([nx + 3.5, ny + 1])} C${P([nx + 7, dipCtl(oDip - 4, ny + 1)])} ${P([nxr - 7, dipCtl(oDip - 4, ny + 1)])} ${P([nxr - 3.5, ny + 1])}`;
  const backBand = `M${P([nx, ny])} ${outerBack} C${P([nxr - 18, dipCtl(ny - 3, ny)])} ${P([nx + 18, dipCtl(ny - 3, ny)])} ${P([nx, ny])}Z`;
  const backStitch = `M${P([nx + 5, ny - 2.5])} C${P([nx + 20, dipCtl(ny - 7.5, ny - 2.5)])} ${P([nxr - 20, dipCtl(ny - 7.5, ny - 2.5)])} ${P([nxr - 5, ny - 2.5])}`;

  const chestY = ny + 190;
  const [cux, cuy] = unit(SI, SO);
  const cuffMid = [(SO[0] + SI[0]) / 2 - cuy * 10, (SO[1] + SI[1]) / 2 + cux * 10];

  const g = {
    body, hole, band, stitch, backBand, backStitch, chestY, labelY: ny,
    side: `M${A[0] - 30},40 H${Ar[0] + 30} V${hem + 20} H${A[0] - 30}Z`,
    sleeveL: `M${P(S)} L${P(SO)} L${P(SI)} L${P(A)}Z`,
    sleeveR: `M${P(Sr)} L${P(SOr)} L${P(SIr)} L${P(Ar)}Z`,
    foldL: `M${P([A[0] + 2, A[1] + 4])} C${P([A[0] + 14, A[1] + 30])} ${P([A[0] + 30, A[1] + 56])} ${P([A[0] + 58, A[1] + 80])}`,
    foldR: `M${P([Ar[0] - 2, Ar[1] + 4])} C${P([Ar[0] - 14, Ar[1] + 30])} ${P([Ar[0] - 30, Ar[1] + 56])} ${P([Ar[0] - 58, Ar[1] + 80])}`,
    foldHiL: `M${P([A[0] + 18, A[1] + 2])} C${P([A[0] + 30, A[1] + 26])} ${P([A[0] + 46, A[1] + 50])} ${P([A[0] + 76, A[1] + 70])}`,
    foldHiR: `M${P([Ar[0] - 18, Ar[1] + 2])} C${P([Ar[0] - 30, Ar[1] + 26])} ${P([Ar[0] - 46, Ar[1] + 50])} ${P([Ar[0] - 76, Ar[1] + 70])}`,
    collarShadow: `M${P([nx - 6, ny + 8])} C${P([nx + 2, dipCtl(oDip + 9, ny + 8)])} ${P([nxr - 2, dipCtl(oDip + 9, ny + 8)])} ${P([nxr + 6, ny + 8])}`,
    backCollarShadow: `M${P([nx + 4, ny + 4])} C${P([nx + 22, dipCtl(ny + 1, ny + 4)])} ${P([nxr - 22, dipCtl(ny + 1, ny + 4)])} ${P([nxr - 4, ny + 4])}`,
    drape: `M${A[0] + 20},${H[1] - 70} Q262,${H[1] - 92} 322,${H[1] - 66} T${Ar[0] - 20},${H[1] - 78}`,
    drapeHi: `M${A[0] + 26},${H[1] - 94} Q262,${H[1] - 116} 322,${H[1] - 90} T${Ar[0] - 26},${H[1] - 102}`,
    hemBand: `M${P([H[0], H[1] - 5])} Q${P([300, hemCtl - 5])} ${P([Hr[0], Hr[1] - 5])}`,
    hemStitch1: `M${P([H[0] + 4, H[1] - 9])} Q${P([300, hemCtl - 9])} ${P([Hr[0] - 4, Hr[1] - 9])}`,
    hemStitch2: `M${P([H[0] + 4, H[1] - 14])} Q${P([300, hemCtl - 14])} ${P([Hr[0] - 4, Hr[1] - 14])}`,
    cuffL: offsetLine(SI, SO, 5, 0),
    cuffR: offsetLine(SOr, SIr, 5, 0),
    cuffStitchL1: offsetLine(SI, SO, 8),
    cuffStitchL2: offsetLine(SI, SO, 12.5),
    cuffStitchR1: offsetLine(SOr, SIr, 8),
    cuffStitchR2: offsetLine(SOr, SIr, 12.5),
    armholeL: `M${P(S)} Q${P([S[0] + 18, (S[1] + A[1]) / 2])} ${P(A)}`,
    armholeR: `M${P(Sr)} Q${P([Sr[0] - 18, (Sr[1] + Ar[1]) / 2])} ${P(Ar)}`,
    anchors: {
      collar: [282, oDip + 1],
      shoulder: [(S[0] + N[0]) / 2 + 6, (S[1] + N[1]) / 2 + 12],
      cuff: cuffMid,
      cotton: [356, chestY + 74],
      side: [Ar[0] - 10, (Ar[1] + Hr[1]) / 2 + 20],
      hem: [236, H[1] - 12],
      label: [324, ny + 7],
    },
  };
  cache[fit] = g;
  return g;
}

/* ---------- colour helpers ---------- */
const hexToRgb = (h) => {
  const n = parseInt(h.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbToHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
export const mix = (a, b, t) => {
  const A = hexToRgb(a), B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
};
export const luminance = (h) => {
  const [r, g, b] = hexToRgb(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const colorOf = (c) => (typeof c === "string" ? COLORS.find((x) => x.id === c) || { id: "", name: "", hex: c } : c);

function tones(hex) {
  const lum = luminance(hex);
  return {
    base: hex,
    band: mix(hex, "#000000", lum > 0.5 ? 0.06 : 0.12),
    hole: mix(hex, "#000000", lum > 0.5 ? 0.36 : 0.42),
    label: lum > 0.42 ? "rgba(20,18,15,.6)" : "rgba(255,255,255,.66)",
  };
}

/* ---------- shared <defs>: patterns, gradients, filters and one clip per fit ---------- */
export function installDefs() {
  if (document.getElementById("tt-defs")) return;
  const r = rng(42);
  const specks = Array.from({ length: 90 }, () => {
    const light = r() > 0.5;
    return `<rect x="${(r() * 64).toFixed(1)}" y="${(r() * 64).toFixed(1)}" width="${(0.8 + r() * 1.8).toFixed(1)}" height="${(0.5 + r() * 0.7).toFixed(1)}" fill="${light ? "rgba(255,255,255,.42)" : "rgba(0,0,0,.3)"}"/>`;
  }).join("");
  const clips = Object.keys(FITS).map((k) => `<clipPath id="clip-${k}" clipPathUnits="userSpaceOnUse"><path d="${geometry(k).body}"/></clipPath>`).join("");
  const blur = (id, sd) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-60" y="-60" width="720" height="760"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<svg id="tt-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>
      <pattern id="knit" width="4" height="5" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="rgba(0,0,0,.6)" stroke-width=".34">
          <ellipse cx="1.2" cy="2.5" rx="1" ry="2.3" transform="rotate(-20 1.2 2.5)"/>
          <ellipse cx="2.8" cy="2.5" rx="1" ry="2.3" transform="rotate(20 2.8 2.5)"/>
        </g>
        <g fill="rgba(255,255,255,.38)">
          <ellipse cx="1.05" cy="2" rx=".34" ry="1.15" transform="rotate(-20 1.2 2.5)"/>
          <ellipse cx="2.95" cy="2" rx=".34" ry="1.15" transform="rotate(20 2.8 2.5)"/>
        </g>
      </pattern>
      <pattern id="rib" width="2.6" height="10" patternUnits="userSpaceOnUse"><rect width="1.1" height="10" fill="rgba(0,0,0,.4)"/></pattern>
      <pattern id="heather" width="64" height="64" patternUnits="userSpaceOnUse">${specks}</pattern>
      <linearGradient id="g-side" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".15" stop-color="#000" stop-opacity=".09"/>
        <stop offset=".33" stop-color="#000" stop-opacity="0"/><stop offset=".67" stop-color="#000" stop-opacity="0"/>
        <stop offset=".85" stop-color="#000" stop-opacity=".11"/><stop offset="1" stop-color="#000" stop-opacity=".38"/>
      </linearGradient>
      <linearGradient id="g-sleeve-l" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      <linearGradient id="g-sleeve-r" x1="1" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <radialGradient id="g-chest" cx=".44" cy=".36" r=".62"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset=".5" stop-color="#fff" stop-opacity=".035"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <linearGradient id="g-hole" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".6" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
      ${blur("f-soft", 5)}${blur("f-fold", 9)}${blur("f-softer", 12)}${blur("f-drop", 9)}
      <filter id="f-wash" filterUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="3" seed="7"/>
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.2 -1.15"/>
      </filter>
      <filter id="f-distress" filterUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 1.75" result="holes"/>
        <feComposite in="SourceGraphic" in2="holes" operator="in"/>
      </filter>
      ${clips}
    </defs></svg>`
  );
}

/* ---------- the shirt ---------- */
let uidN = 0;
export function renderShirt({ color = "itim", fit = "regular", side = "front", print = "", shadow = true, cls = "", label, id, labelLines = ["BAID™", "M · 100% COTTON", "SIQUIJOR × NEG. OR."], wash = false } = {}) {
  const c = colorOf(color);
  const t = tones(c.hex);
  const g = geometry(fit);
  const uid = id || `shirt-${++uidN}`;
  const clip = `url(#clip-${fit})`;
  const aria = label || `${c.name ? c.name + " " : ""}T-shirt, ${side} view`;
  const dash = `fill="none" stroke="rgba(0,0,0,.42)" stroke-width=".9" stroke-dasharray="2.4 1.6"`;
  const collar =
    side === "front"
      ? `<path class="shirt__hole" d="${g.hole}" style="fill:${t.hole}"/>
        <path d="${g.hole}" fill="url(#g-hole)"/>
        <g class="shirt__label" style="fill:${t.label}" font-family="'Space Mono', monospace" font-weight="700" text-anchor="middle">
          <text x="300" y="${g.labelY + 1}" font-size="5.4" letter-spacing=".6">${labelLines[0]}</text>
          <text x="300" y="${g.labelY + 8}" font-size="4.2">${labelLines[1]}</text>
          <text x="300" y="${g.labelY + 13.5}" font-size="3.2" letter-spacing=".4">${labelLines[2]}</text>
        </g>
        <path class="shirt__band" d="${g.band}" fill-rule="evenodd" style="fill:${t.band}"/>
        <path d="${g.band}" fill-rule="evenodd" fill="url(#rib)" opacity=".5"/>
        <path d="${g.stitch}" ${dash}/>
        <path d="${g.band}" fill-rule="evenodd" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1"/>`
      : `<path class="shirt__band" d="${g.backBand}" style="fill:${t.band}"/>
        <path d="${g.backBand}" fill="url(#rib)" opacity=".5"/>
        <path d="${g.backStitch}" ${dash}/>
        <path d="${g.backBand}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1"/>`;

  return `<svg class="shirt ${cls}" viewBox="0 0 600 600" role="img" aria-label="${aria}" data-fit="${fit}" data-side="${side}">
    ${shadow ? `<path class="shirt__drop" d="${g.body}" transform="translate(5 14)" filter="url(#f-drop)"/>` : ""}
    <g class="shirt__root" id="${uid}">
      <path class="shirt__base" d="${g.body}" style="fill:${t.base}"/>
      <path class="shirt__heather" d="${g.body}" fill="url(#heather)" style="opacity:${c.heather ? 1 : 0}"/>
      ${wash ? `<rect width="600" height="600" filter="url(#f-wash)" clip-path="url(#clip-${fit})" opacity=".16"/>` : ""}
      <g class="shirt__print" clip-path="${clip}">${print}</g>
      <g class="shirt__shade" clip-path="${clip}" pointer-events="none">
        <path d="${g.side}" fill="url(#g-side)"/>
        <path d="${g.sleeveL}" fill="url(#g-sleeve-l)"/>
        <path d="${g.sleeveR}" fill="url(#g-sleeve-r)"/>
        <g filter="url(#f-fold)" fill="none" stroke-linecap="round">
          <path d="${g.foldL}" stroke="rgba(0,0,0,.22)" stroke-width="14"/>
          <path d="${g.foldR}" stroke="rgba(0,0,0,.24)" stroke-width="14"/>
          <path d="${g.foldHiL}" stroke="rgba(255,255,255,.09)" stroke-width="12"/>
          <path d="${g.foldHiR}" stroke="rgba(255,255,255,.08)" stroke-width="12"/>
        </g>
        <g filter="url(#f-soft)" fill="none" stroke-linecap="round">
          <path d="${side === "front" ? g.collarShadow : g.backCollarShadow}" stroke="rgba(0,0,0,.3)" stroke-width="9"/>
          <path d="${g.hemBand}" stroke="rgba(0,0,0,.2)" stroke-width="14"/>
          <path d="${g.cuffL}" stroke="rgba(0,0,0,.22)" stroke-width="12"/>
          <path d="${g.cuffR}" stroke="rgba(0,0,0,.22)" stroke-width="12"/>
        </g>
        <g filter="url(#f-softer)" fill="none" stroke-linecap="round">
          <path d="${g.drape}" stroke="rgba(0,0,0,.12)" stroke-width="24"/>
          <path d="${g.drapeHi}" stroke="rgba(255,255,255,.07)" stroke-width="18"/>
        </g>
        <ellipse cx="292" cy="${g.chestY}" rx="170" ry="200" fill="url(#g-chest)"/>
        <rect class="shirt__knit" width="600" height="600" fill="url(#knit)" opacity=".2"/>
        <g ${dash}>
          <path d="${g.hemStitch1}"/><path d="${g.hemStitch2}"/>
          <path d="${g.cuffStitchL1}"/><path d="${g.cuffStitchL2}"/><path d="${g.cuffStitchR1}"/><path d="${g.cuffStitchR2}"/>
        </g>
        <g fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1.1"><path d="${g.armholeL}"/><path d="${g.armholeR}"/></g>
      </g>
      <g class="shirt__collar" pointer-events="none">${collar}</g>
      <path class="shirt__outline" d="${g.body}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.1" pointer-events="none"/>
    </g>
  </svg>`;
}

// Recolour in place so the CSS fill transition can animate the change.
export function setShirtColor(svg, color) {
  const c = colorOf(color);
  const t = tones(c.hex);
  svg.querySelectorAll(".shirt__base").forEach((el) => (el.style.fill = t.base));
  svg.querySelectorAll(".shirt__band").forEach((el) => (el.style.fill = t.band));
  svg.querySelectorAll(".shirt__hole").forEach((el) => (el.style.fill = t.hole));
  svg.querySelectorAll(".shirt__label").forEach((el) => (el.style.fill = t.label));
  svg.querySelectorAll(".shirt__heather").forEach((el) => (el.style.opacity = c.heather ? 1 : 0));
  svg.setAttribute("aria-label", `${c.name ? c.name + " " : ""}T-shirt, ${svg.dataset.side || "front"} view`);
}
