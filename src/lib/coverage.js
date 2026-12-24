// Metro Manila coverage: the 16 cities and 1 municipality of the National Capital Region.
export const STUDIO = { lgu: "manila", area: "Sampaloc, Manila" };

export const ZONES = {
  same: { label: "Same-day", eta: "Same-day dispatch once your order is ready (book by 12 nn)." },
  next: { label: "Next-day", eta: "Next-day delivery once your order is ready." },
};

// col/row place each LGU on a hex grid that roughly follows the real map, north at the top.
// Odd rows are shifted half a hex to the right.
export const LGUS = [
  { id: "valenzuela", name: "Valenzuela", col: 1, row: 0, zone: "next" },
  { id: "caloocan", name: "Caloocan", col: 2, row: 0, zone: "same" },
  { id: "navotas", name: "Navotas", col: 0, row: 1, zone: "same" },
  { id: "malabon", name: "Malabon", col: 1, row: 1, zone: "same" },
  { id: "quezon", name: "Quezon City", label: "Quezon City", col: 2, row: 1, zone: "same" },
  { id: "marikina", name: "Marikina", col: 3, row: 1, zone: "next" },
  { id: "manila", name: "Manila", col: 1, row: 2, zone: "same" },
  { id: "sanjuan", name: "San Juan", col: 2, row: 2, zone: "same" },
  { id: "pasig", name: "Pasig", col: 3, row: 2, zone: "same" },
  { id: "pasay", name: "Pasay", col: 1, row: 3, zone: "same" },
  { id: "mandaluyong", name: "Mandaluyong", col: 2, row: 3, zone: "same" },
  { id: "makati", name: "Makati", col: 2, row: 4, zone: "same" },
  { id: "pateros", name: "Pateros", col: 3, row: 4, zone: "same" },
  { id: "paranaque", name: "Parañaque", col: 1, row: 5, zone: "next" },
  { id: "taguig", name: "Taguig", col: 2, row: 5, zone: "same" },
  { id: "laspinas", name: "Las Piñas", col: 1, row: 6, zone: "next" },
  { id: "muntinlupa", name: "Muntinlupa", col: 2, row: 6, zone: "next" },
];

const LGU_ALIASES = {
  manila: ["manila", "city of manila", "maynila", "mnl"],
  quezon: ["quezon city", "quezon", "qc"],
  makati: ["makati"],
  taguig: ["taguig"],
  pasig: ["pasig"],
  mandaluyong: ["mandaluyong"],
  sanjuan: ["san juan"],
  pasay: ["pasay"],
  paranaque: ["paranaque"],
  laspinas: ["las pinas"],
  muntinlupa: ["muntinlupa"],
  marikina: ["marikina"],
  caloocan: ["caloocan", "kalookan"],
  malabon: ["malabon"],
  navotas: ["navotas"],
  valenzuela: ["valenzuela"],
  pateros: ["pateros"],
};

// Well-known districts, barangays and landmarks, so people can type what they actually call home.
const AREAS = {
  manila: ["sampaloc", "quiapo", "binondo", "tondo", "ermita", "malate", "intramuros", "santa cruz", "sta cruz", "paco", "pandacan", "santa mesa", "sta mesa", "san andres", "san miguel", "espana", "u-belt", "university belt", "divisoria", "port area", "san nicolas", "santa ana", "malacanang", "rizal park", "luneta", "recto"],
  quezon: ["cubao", "araneta", "diliman", "up diliman", "katipunan", "loyola heights", "eastwood", "libis", "novaliches", "fairview", "commonwealth", "tomas morato", "timog", "kamuning", "maginhawa", "teachers village", "banawe", "la loma", "scout area", "new manila", "kamias", "project 4", "project 6", "project 8", "batasan", "trinoma", "sm north", "balintawak", "galas", "san francisco del monte", "sfdm", "west triangle", "vertis north"],
  makati: ["poblacion", "salcedo village", "legaspi village", "legazpi village", "rockwell", "greenbelt", "ayala avenue", "bel-air", "san antonio village", "guadalupe", "magallanes", "dasmarinas village", "forbes park", "urdaneta village", "chino roces", "circuit makati"],
  taguig: ["bgc", "bonifacio global city", "fort bonifacio", "the fort", "mckinley hill", "mckinley", "arca south", "fti", "bicutan", "upper bicutan", "western bicutan", "lower bicutan", "embo", "pembo", "tipas", "ususan", "napindan", "uptown bonifacio"],
  pasig: ["ortigas", "ortigas center", "kapitolyo", "ugong", "rosario", "manggahan", "caniogan", "bagong ilog", "pineda", "san joaquin", "capitol commons", "tiendesitas"],
  mandaluyong: ["shaw boulevard", "boni", "kalentong", "wack wack", "highway hills", "megamall", "sm megamall", "pioneer", "barangka", "plainview"],
  sanjuan: ["greenhills", "little baguio", "pinaglabanan", "n domingo", "west crame", "corazon de jesus"],
  pasay: ["moa", "mall of asia", "sm moa", "libertad", "resorts world", "newport", "villamor", "edsa extension", "pasay rotonda", "malibay", "cartimar"],
  paranaque: ["bf homes", "merville", "betterliving", "moonwalk", "tambo", "la huerta", "aseana", "entertainment city", "okada", "city of dreams", "sun valley", "don bosco"],
  laspinas: ["almanza", "pamplona", "talon", "pilar village", "bf resort", "manuyo", "pulang lupa", "daniel fajardo"],
  muntinlupa: ["alabang", "ayala alabang", "filinvest city", "festival mall", "tunasan", "putatan", "cupang", "bayanan", "madrigal"],
  marikina: ["riverbanks", "concepcion", "marikina heights", "parang", "nangka", "sss village", "industrial valley", "kalumpang", "tumana"],
  caloocan: ["monumento", "bagong silang", "camarin", "deparo", "grace park", "sangandaan", "bagumbong", "tala", "bagong barrio", "maypajo"],
  malabon: ["potrero", "tinajeros", "catmon", "longos", "tonsuya", "acacia", "hulong duhat", "dampalit"],
  navotas: ["tangos", "san jose navotas", "bagumbayan north", "north bay boulevard", "nbbs", "daanghari", "san roque navotas"],
  valenzuela: ["malinta", "marulas", "karuhatan", "dalandanan", "paso de blas", "lingunan", "ugong valenzuela", "gen t de leon", "general t de leon", "mapulang lupa", "canumay"],
  pateros: ["aguho", "martirez", "san roque pateros", "santa ana pateros"],
};

// Places people often type that sit just outside Metro Manila.
const OUTSIDE = ["cavite", "bacoor", "imus", "dasmarinas", "kawit", "general trias", "tagaytay", "laguna", "santa rosa", "sta rosa", "binan", "san pedro", "calamba", "los banos", "bulacan", "meycauayan", "marilao", "bocaue", "malolos", "san jose del monte", "rizal", "antipolo", "cainta", "taytay", "angono", "binangonan", "san mateo", "rodriguez", "montalban", "pampanga", "angeles", "san fernando", "clark", "batangas", "lipa", "cebu", "davao", "iloilo", "bacolod", "baguio", "cagayan de oro", "zamboanga", "pangasinan", "dagupan", "tarlac", "nueva ecija", "quezon province", "lucena", "bataan", "zambales", "subic", "olongapo", "palawan", "puerto princesa", "boracay", "visayas", "mindanao", "province"];

const UPPER = new Set(["sm", "bgc", "moa", "fti", "up", "qc", "mnl", "nbbs", "sfdm", "sss", "bf", "edsa", "u"]);
const DISPLAY = { espana: "España", mckinley: "McKinley", "mckinley hill": "McKinley Hill", malacanang: "Malacañang", "dasmarinas village": "Dasmariñas Village", "n domingo": "N. Domingo", "gen t de leon": "Gen. T. de Leon", "general t de leon": "General T. de Leon" };

export function normalize(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\b(metro manila|ncr|philippines|brgy|barangay)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const titleCase = (s) =>
  DISPLAY[s] ||
  s.split(" ").map((w) => (UPPER.has(w) ? w.toUpperCase() : ["de", "del", "of"].includes(w) ? w : w[0].toUpperCase() + w.slice(1))).join(" ");

export const lguById = (id) => LGUS.find((l) => l.id === id);

const ENTRIES = [];
for (const [lgu, keys] of Object.entries(LGU_ALIASES)) for (const k of keys) ENTRIES.push({ key: normalize(k), status: "covered", lgu, kind: "lgu" });
for (const [lgu, keys] of Object.entries(AREAS)) for (const k of keys) ENTRIES.push({ key: normalize(k), status: "covered", lgu, kind: "area", label: titleCase(normalize(k)) });
for (const k of OUTSIDE) ENTRIES.push({ key: normalize(k), status: "outside", kind: "outside", label: titleCase(normalize(k)) });

const contains = (hay, needle) => (" " + hay + " ").includes(" " + needle + " ");

// Returns { status: 'covered' | 'outside' | 'region' | 'unknown', lgu?, area? }.
export function lookupArea(query) {
  const raw = String(query || "").trim();
  if (!raw) return null;
  const q = normalize(raw);
  if (!q) return /manila|ncr/i.test(raw) ? { status: "region" } : null;
  let best = null;
  let area = null;
  for (const e of ENTRIES) {
    if (!contains(q, e.key)) continue;
    if (!best || e.key.length > best.key.length) best = e;
    if (e.kind === "area" && (!area || e.key.length > area.key.length)) area = e;
  }
  if (!best) return { status: "unknown", query: raw };
  if (best.status === "outside") return { status: "outside", place: best.label, query: raw };
  // "Katipunan, Quezon City" matches the city by length, but the district is the more useful answer.
  const named = best.kind === "area" ? best : area?.lgu === best.lgu ? area : null;
  return { status: "covered", lgu: lguById(best.lgu), area: named ? named.label : null, query: raw };
}

// Autocomplete: whole-word prefix matches first, then shorter names.
export function suggest(query, limit = 6) {
  const q = normalize(query);
  if (q.length < 2) return [];
  const seen = new Set();
  const out = [];
  const scored = ENTRIES.filter((e) => e.status === "covered" && (e.key.startsWith(q) || e.key.includes(" " + q)))
    .map((e) => ({ e, s: (e.key.startsWith(q) ? 0 : 1) + (e.kind === "lgu" ? 0 : 0.5) + e.key.length / 100 }))
    .sort((a, b) => a.s - b.s);
  for (const { e } of scored) {
    const lgu = lguById(e.lgu);
    const label = e.kind === "lgu" ? lgu.name : `${e.label}, ${lgu.name}`;
    if (seen.has(label) || (e.kind === "lgu" && seen.has(lgu.name))) continue;
    seen.add(label);
    out.push({ label, value: e.kind === "lgu" ? lgu.name : e.label, lgu });
    if (out.length >= limit) break;
  }
  return out;
}

export const areasFor = (lguId, n = 4) => (AREAS[lguId] || []).slice(0, n).map((k) => titleCase(normalize(k)));
