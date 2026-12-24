import { TIERS, ADDONS, RUSH } from "../data/print.js";

export const tierFor = (qty) => TIERS.find((t) => qty >= t.min && qty <= t.max) || TIERS[0];

// options: { heavy, back, big, names, rush } booleans. "big" applies to every print on the shirt.
export function estimate(qty, options = {}) {
  const n = Math.min(5000, Math.max(1, Math.round(Number(qty) || 1)));
  const tier = tierFor(n);
  const prints = 1 + (options.back ? 1 : 0);
  let unit = tier.price;
  for (const a of ADDONS) {
    if (!options[a.id]) continue;
    unit += a.unit === "print" ? a.price * prints : a.price;
  }
  const subtotal = unit * n;
  const rushFee = options.rush ? Math.round(subtotal * RUSH) : 0;
  const total = subtotal + rushFee;
  return { qty: n, tier, unit, subtotal, rushFee, total, perPiece: Math.round(total / n) };
}

export const peso = (n) => "₱" + Math.round(n).toLocaleString("en-PH");
