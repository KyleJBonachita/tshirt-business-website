// Estimate model in Philippine pesos. The final quote always comes with the proof.
import { clamp } from "./random.js";

export const BLANK_PRICE = { gaan: 260, sakto: 340, bigat: 430 };

export const METHODS = {
  screen: { id: "screen", name: "Screen print", short: "Screen", min: 24, days: [7, 10], rushDays: [4, 5], perInk: 28, setup: 450, maxInks: 6 },
  dtf: { id: "dtf", name: "DTF print", short: "DTF", min: 1, days: [3, 5], rushDays: [1, 2], perLocation: { front: 140, back: 140, sleeve: 60 } },
  dtg: { id: "dtg", name: "DTG print", short: "DTG", min: 1, days: [3, 5], rushDays: [1, 2], perLocation: { front: 190, back: 190, sleeve: 80 }, underbase: 60 },
};

export const TIERS = [
  { min: 1, off: 0, label: "1–11" },
  { min: 12, off: 0.08, label: "12–23" },
  { min: 24, off: 0.15, label: "24–49" },
  { min: 50, off: 0.22, label: "50–99" },
  { min: 100, off: 0.3, label: "100+" },
];

export const RUSH = 0.2;
export const DELIVERY = { freeFrom: 24, fee: 150 };
export const LOCATION_NAMES = { front: "Front", back: "Back", sleeve: "Sleeve" };

export const tierFor = (qty) => [...TIERS].reverse().find((t) => qty >= t.min) || TIERS[0];

export function estimate({ blank = "sakto", method = "dtf", qty = 24, locations = ["front"], inks = 1, dark = false, rush = false } = {}) {
  const m = METHODS[method] || METHODS.dtf;
  const n = clamp(Math.round(Number(qty) || 1), 1, 5000);
  const locs = locations.length ? locations : ["front"];
  const blankUnit = BLANK_PRICE[blank] ?? BLANK_PRICE.sakto;
  let printUnit = 0;
  let setup = 0;
  if (m.id === "screen") {
    // Each ink needs its own screen per location; dark shirts add a white underbase screen.
    const screens = clamp(Math.round(inks) || 1, 1, m.maxInks) + (dark ? 1 : 0);
    for (const l of locs) {
      printUnit += screens * m.perInk * (l === "sleeve" ? 0.6 : 1);
      setup += screens * m.setup;
    }
  } else {
    for (const l of locs) printUnit += m.perLocation[l] ?? 0;
    if (m.underbase && dark) printUnit += m.underbase * locs.length;
  }
  const tier = tierFor(n);
  const unit = blankUnit + printUnit;
  const subtotal = Math.round(unit * n);
  const discount = Math.round(subtotal * tier.off);
  const rushFee = rush ? Math.round((subtotal - discount + setup) * RUSH) : 0;
  const delivery = n >= DELIVERY.freeFrom ? 0 : DELIVERY.fee;
  const total = subtotal - discount + setup + rushFee + delivery;
  return {
    qty: n, method: m, tier, locations: locs,
    blankUnit, printUnit: Math.round(printUnit), unit: Math.round(unit),
    subtotal, discount, setup, rushFee, delivery, total,
    perShirt: Math.round(total / n),
    belowMin: n < m.min,
    days: rush ? m.rushDays : m.days,
  };
}

// Working days run Monday to Saturday; the studio is closed on Sundays.
export function addWorkingDays(days, from = new Date()) {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) left--;
  }
  return d;
}

export const peso = (n) => "₱" + Math.round(n).toLocaleString("en-PH");
export const shortDate = (d) => d.toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric" });
