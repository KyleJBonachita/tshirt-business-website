// Sample designs. They fill the gallery and double as studio templates ("Remix in studio").
import { INK } from "./inks.js";

const t = (id, text, font, color, x, y, scale = 1, extra = {}) => ({ id, type: "text", text, font, color, x, y, scale, rotate: 0, spacing: 0, curve: 0, ...extra });
const s = (id, key, x, y, scale = 1, rotate = 0) => ({ id, type: "sticker", key, x, y, scale, rotate });

export const DESIGNS = [
  {
    id: "maynila", title: "Maynila", note: "City pride tee", blank: "bigat", color: "itim", method: "screen", qty: 60, card: "red",
    front: [
      t("a", "MAYNILA", "display", INK.red, 300, 208, 0.68, { curve: 38, spacing: 3 }),
      s("b", "sun", 300, 286, 0.95),
      t("c", "PRINTED LOCAL · MNL", "mono", INK.mango, 300, 362, 0.62, { spacing: 3 }),
    ],
    back: [],
  },
  {
    id: "kape", title: "Kape Kanto", note: "Corner café merch", blank: "sakto", color: "gatas", method: "screen", qty: 48, card: "mango",
    front: [
      t("a", "KAPE KANTO", "display", INK.red, 300, 212, 0.52, { curve: 52, spacing: 1 }),
      s("b", "kape", 300, 280, 0.9),
      t("c", "EST. SA KANTO", "mono", INK.itim, 300, 350, 0.78, { spacing: 3 }),
    ],
    back: [],
  },
  {
    id: "takbo", title: "Takbo Tayo", note: "Sunday run club", blank: "gaan", color: "pandan", method: "dtf", qty: 30, card: "blue",
    front: [
      t("a", "TAKBO", "wide", INK.puti, 300, 230, 1, { spacing: 4 }),
      t("b", "tayo!", "hand", INK.mango, 312, 276, 1.05, { rotate: -6 }),
      s("c", "bolt", 372, 210, 0.32, 16),
      t("d", "SUNDAY RUN CLUB · MARIKINA", "mono", INK.puti, 300, 326, 0.55, { spacing: 2 }),
    ],
    back: [],
  },
  {
    id: "ube", title: "Ube Bakehouse", note: "Bakery staff shirts", blank: "sakto", color: "puti", method: "dtg", qty: 12, card: "pink",
    front: [
      t("a", "Ube Bakehouse", "hand", INK.ube, 300, 206, 0.57, { rotate: -4 }),
      s("b", "halohalo", 300, 282, 0.92),
      t("c", "QUEZON CITY", "mono", INK.itim, 300, 356, 0.78, { spacing: 4 }),
    ],
    back: [],
  },
  {
    id: "biyahe", title: "Biyaheng Maynila", note: "Jeepney route tee", blank: "bigat", color: "kalawang", method: "dtf", qty: 24, card: "green",
    front: [
      t("a", "QUIAPO", "display", INK.puti, 300, 204, 0.86, { spacing: 2 }),
      s("b", "jeepney", 300, 276, 1.05),
      t("c", "CUBAO", "display", INK.mango, 300, 350, 0.86, { spacing: 2 }),
    ],
    back: [],
  },
  {
    id: "barkada", title: "Barkada Trip", note: "Friends' trip shirts", blank: "gaan", color: "dagat", method: "dtf", qty: 8, card: "mango",
    front: [
      t("a", "Barkada Trip", "hand", INK.mango, 300, 206, 0.64, { rotate: -5 }),
      s("b", "palm", 264, 282, 0.72, -6),
      s("c", "waves", 334, 300, 0.56),
      t("d", "2026", "display", INK.pink, 300, 362, 0.78, { spacing: 6 }),
    ],
    back: [],
  },
];

export const designById = (id) => DESIGNS.find((d) => d.id === id);
