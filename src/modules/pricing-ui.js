// 06 Presyo: the estimate builder and its thermal-receipt summary. Shares picks with the rest of the site.
import { BLANKS, COLORS, blankById, colorById } from "../data/shirts.js";
import { estimate, METHODS, TIERS, LOCATION_NAMES, addWorkingDays, peso, shortDate } from "../lib/pricing.js";
import { store } from "../store.js";
import { $, $$, radioGroup, swatchHTML, countTo, fillRange } from "./ui.js";
import { icon } from "./icons.js";
import { clamp } from "../lib/random.js";

export function initPricing() {
  const form = $("#calc");
  $("#calc-blank").innerHTML = BLANKS.map((b) => `<label class="opt"><input type="radio" name="blank" value="${b.id}"><span class="opt__ui"><b>${b.name}</b><small>${b.gsm} GSM · ${b.fitLabel}</small><em>${peso(b.price)}</em></span></label>`).join("");
  $("#calc-method").innerHTML = Object.values(METHODS).map((m) => `<label class="opt"><input type="radio" name="method" value="${m.id}"><span class="opt__ui"><b>${m.short}</b><small>${m.min === 1 ? "From 1 pc" : `From ${m.min} pcs`}</small><em>${m.days[0]}–${m.days[1]} days</em></span></label>`).join("");
  $("#calc-color").innerHTML = COLORS.map((c) => swatchHTML(c, false)).join("");
  const colors = radioGroup($("#calc-color"), (v) => store.set({ color: v }, "calc"));
  $("#qty-ticks").innerHTML = [12, 24, 50, 100, 200].map((v) => `<span style="left:${((v - 1) / 299) * 100}%">${v}</span>`).join("");

  const range = $("#calc-qty-range");
  const qty = $("#calc-qty");
  const inks = $("#calc-inks");
  const rush = $("#calc-rush");
  const inkStepper = $("#calc-inks-group .stepper");

  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "blank") store.set({ blank: t.value }, "calc");
    else if (t.name === "method") store.set({ method: t.value }, "calc");
    else if (t.name === "loc") {
      const locs = $$("input[name=loc]:checked", form).map((i) => i.value);
      if (!locs.length) t.checked = true;
      store.set({ locations: locs.length ? locs : [t.value] }, "calc");
    } else if (t === rush) store.set({ rush: t.checked }, "calc");
    else if (t === qty) store.set({ qty: clamp(Math.round(+qty.value) || 1, 1, 5000) }, "calc");
    else if (t === inks) store.set({ inks: clamp(Math.round(+inks.value) || 1, 1, 6) }, "calc");
  });
  range.addEventListener("input", () => store.set({ qty: +range.value }, "calc"));
  qty.addEventListener("input", () => {
    const v = Math.round(+qty.value);
    if (v >= 1 && v <= 5000) store.set({ qty: v }, "calc");
  });
  form.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (b && form.contains(b)) store.set({ inks: clamp(store.get().inks + +b.dataset.step, 1, 6) }, "calc");
  });

  $("#r-no").textContent = `#${Math.floor(1000 + Math.random() * 9000)}`;
  $("#r-date").textContent = new Date().toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });

  const alertEl = $("#calc-alert");
  alertEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-fix]");
    if (b) store.set(b.dataset.fix === "dtf" ? { method: "dtf" } : { qty: 24 }, "calc");
  });

  function render(s) {
    const c = colorById(s.color);
    const b = blankById(s.blank);
    const e = estimate({ blank: s.blank, method: s.method, qty: s.qty, locations: s.locations, inks: s.inks, dark: !!c.dark, rush: s.rush });
    const blankTotal = e.blankUnit * e.qty;
    const screens = e.setup / 450;
    const printSub = s.method === "screen" ? `${s.inks} ink${s.inks > 1 ? "s" : ""}${c.dark ? " + white base" : ""}` : s.method === "dtg" && c.dark ? "incl. white base" : `${e.qty} × ${peso(e.printUnit)}`;
    const rows = [
      [`${b.name} ${b.gsm} · ${c.name}`, `${e.qty} × ${peso(e.blankUnit)}`, peso(blankTotal)],
      [`${e.method.short} · ${e.locations.map((l) => LOCATION_NAMES[l]).join(" + ")}`, printSub, peso(e.subtotal - blankTotal)],
      e.setup && ["Screen setup", `${screens} screen${screens > 1 ? "s" : ""}, one-time`, peso(e.setup)],
      e.discount && ["Volume discount", `${Math.round(e.tier.off * 100)}% off`, `−${peso(e.discount)}`, "save"],
      e.rushFee && ["Rush", "+20%", peso(e.rushFee)],
      ["Delivery", "Metro Manila", e.delivery ? peso(e.delivery) : "FREE", e.delivery ? "" : "save"],
    ].filter(Boolean);
    $("#r-rows").innerHTML = rows.map(([a, sub, v, cls]) => `<div class="r-row${cls ? ` r-row--${cls}` : ""}"><span>${a}<small>${sub}</small></span><b>${v}</b></div>`).join("");
    countTo($("#r-total"), e.total, peso);
    countTo($("#r-per"), e.perShirt, peso);
    $("#r-ready").textContent = `${shortDate(addWorkingDays(e.days[1]))}*`;
    $$("#tiers li").forEach((li, i) => li.classList.toggle("is-current", e.tier === TIERS[i]));

    let msg = "";
    if (e.belowMin) msg = `${icon("circle-alert")}<span>Screen printing starts at 24 pieces. <button type="button" data-fix="dtf">Switch to DTF</button> or <button type="button" data-fix="24">make it 24</button>.</span>`;
    else if (s.method === "dtg" && c.dark) msg = `${icon("info")}<span>DTG on dark shirts needs a white base layer. It's already in the price.</span>`;
    alertEl.innerHTML = msg;
    alertEl.hidden = !msg;
  }

  function syncForm(s) {
    $$("input[name=blank]", form).forEach((i) => (i.checked = i.value === s.blank));
    $$("input[name=method]", form).forEach((i) => (i.checked = i.value === s.method));
    $$("input[name=loc]", form).forEach((i) => (i.checked = s.locations.includes(i.value)));
    colors.set(s.color);
    range.value = Math.min(300, s.qty);
    fillRange(range);
    if (document.activeElement !== qty) qty.value = s.qty;
    inks.value = s.inks;
    const screen = s.method === "screen";
    inkStepper.classList.toggle("is-disabled", !screen);
    $$("button, input", inkStepper).forEach((x) => (x.disabled = !screen));
    $("#calc-inks-help").textContent = screen ? "One screen per ink, per location" : "Only counts for screen print";
    rush.checked = s.rush;
  }

  const sync = (s) => {
    syncForm(s);
    render(s);
  };
  sync(store.get());
  store.on(sync);
}
