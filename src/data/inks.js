// Ink palette shared by text, stickers and the hero print. Screen-print pricing counts distinct inks.
export const INKS = [
  { id: "red", name: "Tinta Red", hex: "#E5432A" },
  { id: "mango", name: "Mangga", hex: "#FFC234" },
  { id: "blue", name: "Manila Blue", hex: "#2C4BE0" },
  { id: "pink", name: "Rosas", hex: "#FF6FA9" },
  { id: "green", name: "Pandan", hex: "#1F8A5B" },
  { id: "ube", name: "Ube", hex: "#8C6BD1" },
  { id: "sky", name: "Langit", hex: "#7CC6F2" },
  { id: "orange", name: "Kahel", hex: "#FF8A2A" },
  { id: "puti", name: "Puti", hex: "#FAF7F0" },
  { id: "itim", name: "Itim", hex: "#1A1814" },
];

export const INK = Object.fromEntries(INKS.map((i) => [i.id, i.hex]));
export const inkName = (hex) => INKS.find((i) => i.hex.toLowerCase() === String(hex).toLowerCase())?.name || hex;
