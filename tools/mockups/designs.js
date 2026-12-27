// BAID Drop 01: the print-ready files (tools/mockups/prints, from t-samples) placed on the vector shirt.
// Shirt coordinates: 600 x 600 viewBox, 15.2 units per inch.

export const SHADES = {
  gabii: { id: "gabii", name: "Gabii", en: "Night", hex: "#18191c", dark: true },
  puti: { id: "puti", name: "Puti", en: "White", hex: "#f4f3ef" },
  balas: { id: "balas", name: "Balas", en: "Sand", hex: "#e3d6bb" },
  gabon: { id: "gabon", name: "Gabon", en: "Fog", hex: "#b4b5b2", heather: true },
  lawod: { id: "lawod", name: "Lawod", en: "Deep sea", hex: "#1d2945", dark: true },
};

const IN = 15.2;
const BACK_TOP = 124; // 3.5 in below the back collar seam
const FRONT = { href: "prints/front-left-chest.png", w: 2.5, h: 3.2 }; // left chest: 3 in below the collar, centre 4 in from the fold

const tee = (id, href, w, h) => ({ id, back: { href, w, h }, fit: "regular", shades: ["gabii"], label: ["BAID™", "M · 100% COTTON", "ba·id · to sharpen"] });

export const PRODUCTS = [
  tee("core-t-v1", "prints/back-island-of-fire.png", 11, 13.45),
  tee("likha-t-v1", "prints/back-make-it-first.png", 11, 12.94),
  tee("likha-t-v2", "prints/back-best-version.png", 11, 13.29),
  tee("likha-t-v3", "prints/back-one-ring.png", 11, 10.52),
  tee("likha-t-v4", "prints/back-greatest-likha.png", 11, 11.78),
];

// ny is the shirt's neck line (geometry(fit).labelY); the front collar seam sits 52 units below it.
export function art(p, side, ny) {
  const img = (href, x, y, w, h) => `<image href="${href}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
  if (side === "back") {
    const w = p.back.w * IN, h = p.back.h * IN;
    return img(p.back.href, 300 - w / 2, BACK_TOP, w, h);
  }
  const w = FRONT.w * IN, h = FRONT.h * IN;
  return img(FRONT.href, 300 + 4 * IN - w / 2, ny + 52 + 3 * IN, w, h);
}

export const BLANK_SHADES = ["gabii", "puti", "gabon", "lawod", "balas"];
