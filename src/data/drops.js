// Drop 01: the four tees in ../t-samples. Prices are placeholders until the shops open.
// Photos per tee: /img/look/<id>-front.webp and -back.webp (same model, same place: the front/back slider),
// /img/drop01/<id>-gabii-back.webp (flat, for the clothesline), /img/art/<id>.webp (the print file).
export const DROP = {
  id: "drop01",
  products: [
    {
      id: "baid-t-v1",
      line: "BAID",
      code: "BAID T-V1",
      title: "Island of Fire",
      price: 749,
      status: "Pre-order",
      model: "man",
      place: "Siquijor beach, facing Negros",
      story:
        "Siquijor was once called Isla del Fuego, the Island of Fire. Sailors saw it glowing at night, and the glow came from fireflies in the molave trees. On the back: the moon with the BAID mark, Cuernos de Negros across the strait, a paraw on the moon path and a molave tree full of fireflies.",
    },
    {
      id: "likha-t-v1",
      line: "LIKHA",
      code: "LIKHA T-V1",
      title: "Create the Best Version of You",
      price: 749,
      status: "Pre-order",
      model: "woman",
      place: "Old trees on a Visayas beach",
      story:
        "A tree makes a new version of itself every year, and keeps every one in its rings. Day one is the orange core. The hard years are the thin rings, because slow growth is still growth. The rot pocket is what broke you, and the tree grew around it. The bold ring is the year you almost quit. The outer ring is today.",
    },
    {
      id: "likha-t-v2",
      line: "LIKHA",
      code: "LIKHA T-V2",
      title: "You Are Your Greatest Likha",
      price: 749,
      status: "Pre-order",
      model: "man",
      place: "Rocky coast, Philippines",
      story:
        "Someone sits on a boulder at sunset with a hammer and chisel, carving themselves out of the stone. From the waist up they're finished; the hips and legs are still rough rock. You're the work in progress and the one holding the chisel.",
    },
    {
      id: "likha-t-v3",
      line: "LIKHA",
      code: "LIKHA T-V3",
      title: "Make It First. Fix It Later.",
      price: 749,
      status: "Pre-order",
      model: "woman",
      place: "Bangka under the coconut palms",
      story:
        "The LIKHA oath: himo-a una, ayoha unya. Make it first, fix it later. Half of the bangka is still a builder's drawing; the other half is already at sea with its sail up. Nobody waits for a perfect boat to go fishing.",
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
