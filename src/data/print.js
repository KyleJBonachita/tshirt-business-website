// BAID Print: custom-order prices (pesos) and the ready-made phrases in the preview tool.
export const TIERS = [
  { min: 1, max: 5, price: 350 },
  { min: 6, max: 19, price: 320 },
  { min: 20, max: 49, price: 290 },
  { min: 50, max: Infinity, price: 260 },
];

export const ADDONS = [
  { id: "heavy", label: "Heavyweight 260 GSM tee", price: 120, unit: "pc" },
  { id: "back", label: "Back print (up to A4)", price: 100, unit: "pc" },
  { id: "big", label: "Bigger print (A3)", price: 60, unit: "print" },
  { id: "names", label: "Name or number", price: 40, unit: "pc" },
];

export const RUSH = 0.2;
export const TURNAROUND = { normal: "3–5 days", rush: "1–2 days" };

// Same meaning, different words: Bisaya and Tagalog side by side.
export const PHRASES = [
  { bisaya: "Amping", tagalog: "Ingat", en: "Take care" },
  { bisaya: "Palangga taka", tagalog: "Mahal kita", en: "I love you" },
  { bisaya: "Pareho ra ta", tagalog: "Pareho lang tayo", en: "We're the same" },
  { bisaya: "Kaya nato ni", tagalog: "Kaya natin 'to", en: "We can do this" },
  { bisaya: "Lami kaayo", tagalog: "Ang sarap", en: "So good" },
  { bisaya: "Himo. Susi. Sulbad.", tagalog: "Likha. Suri. Lutas.", en: "Create. Examine. Solve." },
];
