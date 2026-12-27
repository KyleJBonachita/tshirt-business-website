// Drop 01: the four tees from t-samples. Prices are placeholders until the shops open.
// Images: public/img/lookbook/<id>-model.webp (on model) and public/img/drop01/<id>-gabii-<back|front>.webp (flat).
export const LINES = {
  core: { name: "CORE", color: "var(--core)", note: "The brand tees" },
  likha: { name: "LIKHA", color: "var(--likha)", note: "To create · Bisaya: himo" },
  suri: { name: "SURI", color: "var(--suri)", note: "To examine · Bisaya: susi" },
  lutas: { name: "LUTAS", color: "var(--lutas)", note: "To solve · Bisaya: sulbad" },
};

const BASE_DETAILS = [
  ["Tee", "Black cotton, regular fit"],
  ["Front", "BAID logo, left chest, 2.5 in"],
];

export const DROP = {
  id: "drop01",
  name: "Drop 01",
  products: [
    {
      id: "core-t-v1",
      line: "core",
      code: "CORE T-V1",
      title: "Island of Fire",
      price: 749,
      status: "Pre-order",
      lead: "Siquijor, the night the Spaniards named it.",
      concept:
        "Siquijor was once called Isla del Fuego, the Island of Fire. The story goes that sailors saw the whole island glowing at night, and the light came from fireflies in the molave trees. The back keeps that night: the moon wearing the BAID mark, Cuernos de Negros across the strait, a paraw sailing the moon path and a molave tree full of light. Small lights, all together, make an island glow.",
      details: [...BASE_DETAILS, ["Back", "Island of Fire, 11 in wide"]],
    },
    {
      id: "likha-t-v1",
      line: "likha",
      code: "LIKHA T-V1",
      title: "Make It First. Fix It Later.",
      price: 749,
      status: "Pre-order",
      lead: "The LIKHA oath: himo una, ayo-a unya.",
      concept:
        "Half the circle is still a sketch on dot-grid paper, with notes like \"// TODO: add color\". The other half is finished: the sun, the Negros peaks, Siquijor's palms and a bangka whose orange sail crosses the line. The pencil is still drawing. Every finished thing started as a messy first draft, so start before it's perfect.",
      details: [...BASE_DETAILS, ["Back", "Make It First, 11 in wide"]],
    },
    {
      id: "likha-t-v2",
      line: "likha",
      code: "LIKHA T-V2",
      title: "One Ring at a Time",
      price: 749,
      status: "Pre-order",
      lead: "Create the best version of you.",
      concept:
        "A tree keeps its whole life in rings. Day one is the orange core. The hard years are the narrow rings, because slow growth is still growth. What broke you is a scar the tree grew around. The year you almost quit is one bold ring: you didn't. Today is the newest ring, still growing.",
      details: [...BASE_DETAILS, ["Back", "Tree rings, 11 in wide"]],
    },
    {
      id: "likha-t-v3",
      line: "likha",
      code: "LIKHA T-V3",
      title: "You Are Your Greatest Likha",
      price: 749,
      status: "Pre-order",
      lead: "The best thing you'll ever make is you.",
      concept:
        "The back is a museum wall. An ornate gallery frame hangs empty on purpose, so it frames the person wearing it, with a picture lamp lighting it. The wall label reads YOU: self-portrait, ongoing. Time, mistakes, late nights, second chances and the people who stayed. Not for sale, 1/1.",
      details: [...BASE_DETAILS, ["Back", "Gallery wall, 11 in wide"]],
    },
  ],
};

// Hero lookbook, in order. Each slide links to its tee.
export const LOOKS = [
  { img: "one-ring-river", product: "likha-t-v2", alt: "A woman by a river, seen from behind, wearing the LIKHA T-V2 tree-ring tee" },
  { img: "island-of-fire-cliff", product: "core-t-v1", alt: "A man sitting on a cliff above green valleys and a volcano, wearing the Island of Fire tee" },
  { img: "likha-t-v1-model", product: "likha-t-v1", alt: "Back view of a model wearing the Make It First. Fix It Later. tee" },
  { img: "likha-t-v3-model", product: "likha-t-v3", alt: "Back view of a model wearing the You Are Your Greatest Likha tee" },
];

export const SIZES = [
  { size: "S", width: 18, length: 27 },
  { size: "M", width: 20, length: 28 },
  { size: "L", width: 22, length: 29 },
  { size: "XL", width: 24, length: 30 },
  { size: "2XL", width: 26, length: 31 },
];
