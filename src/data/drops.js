// Drop 01: the four tees from t-samples. Prices are placeholders until the shops open.
// Photos: public/img/look/<id>.webp (+ -640) on a model in Siquijor; public/img/drop01/<id>-gabii-<back|front>.webp flat.
export const LINES = {
  core: "CORE",
  likha: "LIKHA",
  suri: "SURI",
  lutas: "LUTAS",
};

const tee = [
  ["Tee", "Black cotton, regular fit"],
  ["Front", "BAID logo, left chest"],
];

export const DROP = {
  id: "drop01",
  products: [
    {
      id: "core-t-v1",
      line: "core",
      code: "CORE T-V1",
      title: "Island of Fire",
      price: 749,
      status: "Pre-order",
      place: "Siquijor beach, facing Negros",
      alt: "Back view of a man on a Siquijor beach wearing the black Island of Fire tee",
      story:
        "Siquijor was once called Isla del Fuego, the Island of Fire. The story goes that sailors saw the island glowing at night, and the glow came from fireflies in the molave trees. On the back: the moon with the BAID mark, Cuernos de Negros across the strait, a paraw sailing the moon path and a molave tree full of fireflies. It's where BAID comes from.",
      details: [...tee, ["Back", "Island of Fire, 11 in wide"]],
    },
    {
      id: "likha-t-v1",
      line: "likha",
      code: "LIKHA T-V1",
      title: "Make It First. Fix It Later.",
      price: 749,
      status: "Pre-order",
      place: "Beach hut, Siquijor",
      alt: "Back view of a woman by a beach hut in Siquijor wearing the black Make It First tee",
      story:
        "The LIKHA motto: himo una, ayo-a unya. Half the circle is still a pencil sketch on dot-grid paper, with notes like “// TODO: add color”. The other half is finished: sun, mountains, palms and a bangka with an orange sail. The pencil is still drawing the line between them. Start before it's perfect.",
      details: [...tee, ["Back", "Make It First, 11 in wide"]],
    },
    {
      id: "likha-t-v2",
      line: "likha",
      code: "LIKHA T-V2",
      title: "Create the Best Version of You",
      price: 749,
      status: "Pre-order",
      place: "Cambugahay Falls, Lazi, Siquijor",
      alt: "Back view of a man at Cambugahay Falls in Siquijor wearing the black LIKHA painter tee",
      story:
        "A painter in a backwards cap works on a canvas: someone standing on a summit at sunrise, arms up. The someone is the painter. The brush is still mid-stroke, and the I in LIKHA is a paintbrush too. You're the artist and the artwork at the same time, so keep painting.",
      details: [...tee, ["Back", "The painter, 11 in wide"]],
    },
    {
      id: "likha-t-v3",
      line: "likha",
      code: "LIKHA T-V3",
      title: "One Ring at a Time",
      price: 749,
      status: "Pre-order",
      place: "Palm-swing beach, Siquijor",
      alt: "Back view of a woman on a Siquijor beach with coconut palms, wearing the black tree-ring tee",
      story:
        "A tree keeps its whole life in its rings. Day one is the orange core. The hard years are the thin rings, because slow growth is still growth. The scar is what broke you, and the tree grew around it. One bold ring marks the year you almost quit. The outer ring is today, still growing.",
      details: [...tee, ["Back", "Tree rings, 11 in wide"]],
    },
  ],
};

export const SIZES = [
  { size: "S", width: 18, length: 27 },
  { size: "M", width: 20, length: 28 },
  { size: "L", width: 22, length: 29 },
  { size: "XL", width: 24, length: 30 },
  { size: "2XL", width: 26, length: 31 },
];
