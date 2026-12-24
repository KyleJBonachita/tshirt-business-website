// BAID Print price list and the quick-quote calculator.
import { TIERS, ADDONS, TURNAROUND } from "../data/print.js";
import { estimate, peso } from "../lib/estimate.js";
import { toast } from "./ui.js";

const range = (t) => (t.max === Infinity ? `${t.min}+` : `${t.min}–${t.max}`);

export function initPricing() {
  const tiers = document.getElementById("tiers");
  tiers.innerHTML = `<caption class="label">Price per shirt</caption>
    <thead><tr><th scope="col">Quantity</th><th scope="col">Per shirt</th></tr></thead>
    <tbody>${TIERS.map((t) => `<tr data-min="${t.min}"><td>${range(t)} pcs</td><td><b>${peso(t.price)}</b></td></tr>`).join("")}</tbody>`;
  document.getElementById("addons").innerHTML = `<caption class="label">Add-ons</caption>
    <tbody>${ADDONS.map((a) => `<tr><td>${a.label}</td><td class="addon">+${peso(a.price)}${a.unit === "print" ? " per print" : ""}</td></tr>`).join("")}<tr><td>Rush order (${TURNAROUND.rush})</td><td class="addon">+20%</td></tr></tbody>`;

  const form = document.getElementById("calc");
  const out = document.getElementById("calc-out");
  document.getElementById("calc-opts").insertAdjacentHTML(
    "beforeend",
    ADDONS.map((a) => `<label class="check"><input type="checkbox" name="${a.id}" /><span>${a.label}</span><small>+${peso(a.price)}</small></label>`).join("")
  );

  let last;
  const update = () => {
    const opts = Object.fromEntries([...ADDONS.map((a) => a.id), "rush"].map((k) => [k, form.elements[k].checked]));
    const e = estimate(form.elements.qty.value, opts);
    last = { e, opts };
    out.innerHTML = `<b>${peso(e.total)}</b><span>${e.qty} shirt${e.qty > 1 ? "s" : ""} × ${peso(e.perPiece)}${opts.rush ? " incl. rush" : ""} · ready in ${opts.rush ? TURNAROUND.rush : TURNAROUND.normal}</span>`;
    tiers.querySelectorAll("tbody tr").forEach((tr) => tr.classList.toggle("is-best", +tr.dataset.min === e.tier.min));
  };
  form.addEventListener("input", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  update();

  // "Send this to us" copies the quote so it can be pasted into Messenger.
  document.getElementById("calc-send").addEventListener("click", async () => {
    const { e, opts } = last;
    const extras = ADDONS.filter((a) => opts[a.id]).map((a) => a.label);
    const text = `Hi BAID Print! Quote request: ${e.qty} shirts${extras.length ? ` (${extras.join(", ")})` : ""}${opts.rush ? ", rush" : ""}. Estimate ${peso(e.total)} (${peso(e.perPiece)} each).`;
    try {
      await navigator.clipboard.writeText(text);
      toast("Quote copied. Paste it in your message to us.");
    } catch {
      toast("Your quote: " + text);
    }
  });
}
