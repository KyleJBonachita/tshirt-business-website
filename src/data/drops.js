// Drop 01: the tees in ../t-samples. Prices are placeholders until the shops open.
// Photos: /img/look/<id>.webp (+ -640) on a model in Siquijor, /img/drop01/<id>-gabii-<back|front>.webp flat,
// /img/art/<id>.webp the print file itself (transparent, 1150 px wide).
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
      art: { ratio: 13.45 / 11, file: "back-v2" },
      alt: "Back view of a man on a Siquijor beach wearing the black Island of Fire tee",
      story:
        "Siquijor was once called Isla del Fuego, the Island of Fire. The story goes that sailors saw the island glowing at night, and the glow came from fireflies in the molave trees. On the back: the moon with the BAID mark, Cuernos de Negros across the strait, a paraw on the moon path and a molave tree full of fireflies.",
      details: [...tee, ["Back", "Island of Fire, 11 × 13.45 in"]],
    },
    {
      id: "likha-t-v1",
      line: "likha",
      code: "LIKHA T-V1",
      title: "Make It First. Fix It Later.",
      price: 749,
      status: "Pre-order",
      place: "Beach hut, Siquijor",
      art: { ratio: 12.94 / 11, file: "back-v3" },
      alt: "Back view of a woman by a beach hut in Siquijor wearing the black Make It First tee",
      story:
        "The LIKHA motto: himo una, ayo-a unya. Half the circle is still a pencil sketch on dot-grid paper, with notes like “// TODO: add color”. The other half is finished: sun, mountains, palms and a bangka with an orange sail. The pencil is still drawing the line between them.",
      details: [...tee, ["Back", "Make It First, 11 × 12.94 in"]],
    },
    {
      id: "likha-t-v2",
      line: "likha",
      code: "LIKHA T-V2",
      title: "Create the Best Version of You",
      price: 749,
      status: "Pre-order",
      place: "Cambugahay Falls, Lazi, Siquijor",
      art: { ratio: 13.29 / 11, file: "back-v6" },
      alt: "Back view of a man at Cambugahay Falls in Siquijor wearing the black LIKHA painter tee",
      story:
        "A painter in a backwards cap works on a canvas: someone on a summit at sunrise, arms up. The someone is the painter. The brush is still mid-stroke, and the I in LIKHA is a paintbrush too. You're the artist and the artwork at the same time.",
      details: [...tee, ["Back", "The painter, 11 × 13.29 in"]],
    },
    {
      id: "likha-t-v3",
      line: "likha",
      code: "LIKHA T-V3",
      title: "One Ring at a Time",
      price: 749,
      status: "Pre-order",
      place: "Palm-swing beach, Siquijor",
      art: { ratio: 10.52 / 11, file: "back-v7" },
      alt: "Back view of a woman on a Siquijor beach with coconut palms, wearing the black tree-ring tee",
      story:
        "A tree keeps its whole life in its rings. Day one is the orange core. The hard years are the thin rings, because slow growth is still growth. The scar is what broke you, and the tree grew around it. One bold ring marks the year you almost quit. The outer ring is today.",
      details: [...tee, ["Back", "Tree rings, 11 × 10.52 in"]],
    },
    {
      id: "likha-t-v4",
      line: "likha",
      code: "LIKHA T-V4",
      title: "You Are Your Greatest Likha",
      price: 749,
      status: "Coming soon",
      place: "Palm-swing beach, Siquijor",
      art: { ratio: 11.78 / 11, file: "back-v12" },
      alt: "Back view of a man on a Siquijor beach wearing the black You Are Your Greatest Likha tee",
      story:
        "Someone stands on a rock at sunset with a hammer raised, carving themselves out of the stone they stand on, and the chips fly. You are the work in progress, and the one holding the hammer. This design is still being finished.",
      details: [...tee, ["Back", "The carving, 11 × 11.78 in"]],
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
