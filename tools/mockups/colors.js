// The three house blanks and eight colourways. Prices are per shirt, before printing.
export const BLANKS = [
  {
    id: "gaan",
    name: "Gaan",
    gsm: 180,
    meaning: "gaan · lightness",
    fit: "classic",
    fitLabel: "Classic fit",
    yarn: "30s combed cotton",
    tagline: "Light and breathable, made for Manila heat and all-day events.",
    price: 260,
    best: "Events, giveaways, everyday wear",
    sizes: "XS–3XL",
    feel: "Soft, light drape",
    opacity: 0.74,
  },
  {
    id: "sakto",
    name: "Sakto",
    gsm: 220,
    meaning: "sakto · just right",
    fit: "regular",
    fitLabel: "Regular fit",
    yarn: "24s combed ring-spun cotton",
    tagline: "Our bestseller: structured but still soft. Not too thick, not too thin.",
    price: 340,
    best: "Org shirts, team uniforms, merch",
    sizes: "XS–3XL",
    feel: "Smooth, medium weight",
    opacity: 0.86,
  },
  {
    id: "bigat",
    name: "Bigat",
    gsm: 260,
    meaning: "bigat · weight",
    fit: "boxy",
    fitLabel: "Boxy, dropped shoulder",
    yarn: "20s heavyweight combed cotton",
    tagline: "A heavyweight streetwear blank with a boxy drape that holds its shape.",
    price: 430,
    best: "Clothing brands, merch drops, premium gifts",
    sizes: "S–2XL",
    feel: "Dense, structured",
    opacity: 0.95,
  },
];

export const COLORS = [
  { id: "puti", name: "Puti", en: "White", hex: "#F6F4EE" },
  { id: "gatas", name: "Gatas", en: "Milk", hex: "#EADFC8" },
  { id: "abo", name: "Abo", en: "Heather grey", hex: "#B3B1AC", heather: true },
  { id: "itim", name: "Itim", en: "Black", hex: "#1D1C1A", dark: true },
  { id: "dagat", name: "Dagat", en: "Navy", hex: "#1F2B48", dark: true },
  { id: "pandan", name: "Pandan", en: "Green", hex: "#3B6A4A", dark: true },
  { id: "ube", name: "Ube", en: "Purple", hex: "#6A4F94", dark: true },
  { id: "kalawang", name: "Kalawang", en: "Rust", hex: "#A64F2E", dark: true },
];

// Chest is measured pit to pit, length from the high point of the shoulder. Inches.
export const SIZE_CHART = {
  gaan: [["XS", 17, 26.5], ["S", 18, 27.5], ["M", 19.5, 28.5], ["L", 21, 29.5], ["XL", 22.5, 30.5], ["2XL", 24, 31.5], ["3XL", 25.5, 32]],
  sakto: [["XS", 18, 26.5], ["S", 19, 27.5], ["M", 20.5, 28.5], ["L", 22, 29.5], ["XL", 23.5, 30.5], ["2XL", 25, 31.5], ["3XL", 26.5, 32.5]],
  bigat: [["S", 21, 26], ["M", 22.5, 27], ["L", 24, 28], ["XL", 25.5, 29], ["2XL", 27, 30]],
};

export const blankById = (id) => BLANKS.find((b) => b.id === id) || BLANKS[1];
export const colorById = (id) => COLORS.find((c) => c.id === id) || COLORS[3];
