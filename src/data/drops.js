// Drop 01. Add new versions here (images live in public/img/<drop>/<id>-<shade>-<side>.webp).
export const LINES = {
  core: { name: "CORE", color: "var(--core)" },
  likha: { name: "LIKHA", color: "var(--likha)" },
  suri: { name: "SURI", color: "var(--suri)" },
  lutas: { name: "LUTAS", color: "var(--lutas)" },
};

export const SHADES = {
  gabii: { name: "Gabii", en: "Night", hex: "#18191c" },
  puti: { name: "Puti", en: "White", hex: "#f4f3ef" },
  balas: { name: "Balas", en: "Sand", hex: "#e3d6bb" },
  gabon: { name: "Gabon", en: "Fog", hex: "#b4b5b2" },
  lawod: { name: "Lawod", en: "Deep sea", hex: "#1d2945" },
  uling: { name: "Uling", en: "Washed coal", hex: "#3c3d40" },
};

export const DROP = {
  id: "drop01",
  name: "Drop 01",
  products: [
    {
      id: "core-t-v1",
      line: "core",
      code: "CORE T-V1",
      title: "Baid",
      price: 599,
      meta: "Regular fit · 220 GSM cotton · S–2XL",
      shades: ["gabii", "puti"],
      concept:
        "The master mark: a whetstone cut by a code slash. Skill isn't a gift, it's something you sharpen every day. Front: the BAID mark on the left chest. Back: the word, what it means in Bisaya, and the four verbs behind it.",
    },
    {
      id: "likha-t-v1",
      line: "likha",
      code: "LIKHA T-V1",
      title: "Hello, Kalibutan",
      price: 699,
      meta: "Heavyweight 260 GSM · boxy fit · S–2XL",
      shades: ["balas", "gabii"],
      concept:
        "Every builder's first program says hello to the world. Ours says it in Bisaya: kalibutan means world. Under the wireframe is the builder's oath, himo una, ayo-a unya: make it first, fix it later.",
    },
    {
      id: "suri-t-v1",
      line: "suri",
      code: "SURI T-V1",
      title: "Susiha Una",
      price: 649,
      meta: "Regular fit · 220 GSM cotton · S–2XL",
      shades: ["gabii", "gabon"],
      concept:
        "Check it first. A terminal scan of everyday life (coffee full, wifi strong, sleep lacking, deadline tomorrow) for people who read logs for fun and never trust a green checkmark they didn't verify.",
    },
    {
      id: "lutas-t-v1",
      line: "lutas",
      code: "LUTAS T-V1",
      title: "Sulbad sa Kaadlawon",
      price: 649,
      meta: "Regular fit · washed finish · S–2XL",
      shades: ["uling", "lawod"],
      concept:
        "Solved at dawn. For everyone who has shipped the fix at 3 a.m. and watched the 200 OK roll in. The print is worn on purpose, like the person wearing it. It works sa akong makina.",
    },
  ],
};
