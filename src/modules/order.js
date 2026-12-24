// 08 Order: the request form (prefilled from the shared picks and the studio design), validation,
// and the "order ticket" it flips into. There is no backend: the ticket hands off by email or clipboard.
import { BLANKS, COLORS, blankById, colorById } from "../data/shirts.js";
import { METHODS, estimate, peso, shortDate } from "../lib/pricing.js";
import { LGUS } from "../lib/coverage.js";
import { CONFIG } from "../config.js";
import { store } from "../store.js";
import { renderShirt } from "./shirt.js";
import { renderLayers, esc } from "./art.js";
import { FIT_OF, designPrice } from "./studio.js";
import { $, $$, toast, hideToast } from "./ui.js";
import { icon } from "./icons.js";
import { gsap, ScrollTrigger, reduced } from "./motion.js";

const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export function initOrder() {
  $$("[data-config]").forEach((el) => {
    const k = el.dataset.config;
    el.textContent = CONFIG[k];
    if (el.tagName === "A") el.href = k === "email" ? `mailto:${CONFIG.email}` : CONFIG.phoneHref;
  });

  const form = $("#order-form");
  const ticket = $("#ticket");
  const f = form.elements;
  f.city.insertAdjacentHTML("beforeend", [...LGUS].sort((a, b) => a.name.localeCompare(b.name)).map((l) => `<option value="${l.name}">${l.name}</option>`).join("") + `<option value="Studio pickup (Sampaloc)">Studio pickup (Sampaloc)</option>`);
  f.blank.innerHTML = BLANKS.map((b) => `<option value="${b.id}">${b.name} ${b.gsm} · ${b.fitLabel}</option>`).join("");
  f.color.innerHTML = COLORS.map((c) => `<option value="${c.id}">${c.name} (${c.en})</option>`).join("");
  f.method.innerHTML = Object.values(METHODS).map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
  f.date.min = iso(new Date());

  const fromStore = (s) => {
    f.blank.value = s.blank;
    f.color.value = s.color;
    f.method.value = s.method;
    if (document.activeElement !== f.qty) f.qty.value = s.qty;
  };
  fromStore(store.get());
  store.on(fromStore);
  ["blank", "color", "method"].forEach((k) => f[k].addEventListener("change", () => store.set({ [k]: f[k].value }, "order")));
  f.qty.addEventListener("change", () => {
    const v = Math.round(+f.qty.value);
    if (v >= 1 && v <= 5000) store.set({ qty: v }, "order");
  });

  /* ---------- design attached from the studio ---------- */
  let design = null;
  const box = $("#order-design");
  const renderDesign = () => {
    if (!design) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    const fit = FIT_OF[design.blank];
    const sides = ["front", "back"].filter((sd) => design.layers[sd].length);
    const thumbs = (sides.length ? sides : ["front"]).map((sd) => `<span>${renderShirt({ color: design.color, fit, side: sd, print: renderLayers(design.layers[sd], `od-${sd}`), shadow: false, label: `${design.name}, ${sd}` })}</span>`).join("");
    box.innerHTML = `<div class="form__design-thumbs">${thumbs}</div><p><b></b>From the studio · ${design.inks} ink${design.inks > 1 ? "s" : ""} · about ${peso(design.perShirt)} per shirt</p><button type="button" class="icon-btn" data-remove aria-label="Remove the attached design">${icon("x", 18)}</button>`;
    $("b", box).textContent = design.name;
    box.hidden = false;
    if (!reduced) gsap.fromTo(box, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.8)" });
  };
  box.addEventListener("click", (e) => {
    if (!e.target.closest("[data-remove]")) return;
    design = null;
    renderDesign();
  });
  window.addEventListener("tt:design", (e) => {
    if (!ticket.hidden) reset();
    design = e.detail;
    renderDesign();
    setTimeout(() => f.name.focus({ preventScroll: true }), 900);
  });

  /* ---------- validation ---------- */
  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Please enter your name."),
    mobile: (v) => (/^(\+?63|0)9\d{9}$/.test(v.replace(/[\s()-]/g, "")) ? "" : "Enter a PH mobile number, like 0917 123 4567."),
    email: (v) => (!v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "That email doesn't look right."),
    city: (v) => (v ? "" : "Choose where we're delivering."),
    qty: (v) => {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 1 || n > 5000) return "Enter how many shirts (1 to 5,000).";
      return f.method.value === "screen" && n < 24 ? "Screen printing starts at 24 pieces. Choose DTF for smaller runs." : "";
    },
    date: (v) => (!v || v >= iso(new Date()) ? "" : "Pick today or a later date."),
    file: () => (!f.file.files[0] || f.file.files[0].size <= 25 * 1024 * 1024 ? "" : "Files up to 25 MB, please. Send bigger ones by email."),
  };
  const check = (name) => {
    const el = f[name];
    const msg = rules[name](el.value);
    const field = el.closest(".field");
    const err = $(".field__err", field);
    field.classList.toggle("is-invalid", !!msg);
    el.setAttribute("aria-invalid", !!msg);
    err.id ||= `err-${name}`;
    el.setAttribute("aria-describedby", err.id);
    err.textContent = msg;
    return !msg;
  };
  Object.keys(rules).forEach((name) => {
    f[name].addEventListener("blur", () => f[name].value && check(name));
    f[name].addEventListener("input", () => f[name].closest(".field").classList.contains("is-invalid") && check(name));
  });
  f.method.addEventListener("change", () => f.qty.value && check("qty"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const bad = Object.keys(rules).filter((n) => !check(n));
    if (bad.length) {
      f[bad[0]].focus();
      toast("Please check the highlighted fields.");
      return;
    }
    hideToast();
    showTicket();
  });

  /* ---------- ticket ---------- */
  function showTicket() {
    const d = Object.fromEntries(new FormData(form));
    const s = { ...store.get(), blank: d.blank, color: d.color, method: d.method, qty: +d.qty };
    const est = design ? designPrice(design.layers, s).est : estimate({ blank: s.blank, method: s.method, qty: s.qty, locations: s.locations, inks: s.inks, dark: !!colorById(s.color).dark, rush: s.rush });
    const now = new Date();
    const ref = `TT-${iso(now).slice(2).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const b = blankById(s.blank);
    const c = colorById(s.color);
    const file = f.file.files[0];
    const rows = [
      ["Name", d.name.trim()],
      ["Mobile", d.mobile.trim()],
      d.email && ["Email", d.email.trim()],
      ["Deliver to", d.city],
      ["Shirt", `${b.name} ${b.gsm} · ${c.name}`],
      ["Print", METHODS[s.method].name],
      ["Quantity", `${s.qty} pcs`],
      d.date && ["Needed by", shortDate(new Date(`${d.date}T00:00`))],
      design && ["Design", design.name],
      file && ["Artwork", file.name],
      ["Estimate", `${peso(est.total)} (${peso(est.perShirt)} per shirt)`],
    ].filter(Boolean);
    const summary = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}${d.details?.trim() ? `\n\nNotes: ${d.details.trim()}` : ""}\n\nRef: ${ref}`;
    const mail = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Order request ${ref}`)}&body=${encodeURIComponent(`Hi ${CONFIG.brand}!\n\n${summary}`)}`;
    const first = d.name.trim().split(/\s+/)[0];
    ticket.innerHTML = `
      <div class="ticket__head"><b>Salamat, ${esc(first)}!</b><span class="ticket__ref">${ref}</span></div>
      <span class="ticket__stamp" aria-hidden="true">READY</span>
      <div class="ticket__rows">${rows.map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join("")}</div>
      <p class="ticket__next">Last step: send this to the studio and we'll reply within one working day with your free proof.</p>
      <div class="ticket__actions">
        <a class="btn btn--red btn--lg" href="${mail}">${icon("mail", 18)} Email it to us</a>
        <button type="button" class="btn btn--paper" data-copy>${icon("copy", 18)} Copy details</button>
        <button type="button" class="btn btn--paper" data-new>${icon("refresh-cw", 18)} Start a new request</button>
      </div>
      <p class="ticket__fine">Nothing is charged yet.${file ? " Attach your artwork file to the email." : ""}</p>`;
    $("[data-copy]", ticket).addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(summary);
        toast("Order details copied. Paste them into Viber or Messenger.");
      } catch {
        toast("Couldn't copy automatically. Select the details and copy them.");
      }
    });
    $("[data-new]", ticket).addEventListener("click", reset);
    flip(form, ticket, () => {
      if (!reduced) gsap.from($(".ticket__stamp", ticket), { scale: 2.6, opacity: 0, rotate: -40, duration: 0.32, ease: "power4.in" });
      ticket.focus({ preventScroll: true });
    });
  }

  function flip(from, to, done) {
    const end = () => {
      gsap.set(from, { clearProps: "transform" });
      ScrollTrigger.refresh();
      done?.();
    };
    if (reduced) {
      from.hidden = true;
      to.hidden = false;
      return end();
    }
    gsap.timeline({ onComplete: end })
      .to(from, { rotateY: 90, duration: 0.32, ease: "power2.in" })
      .add(() => {
        from.hidden = true;
        to.hidden = false;
      })
      .fromTo(to, { rotateY: -90 }, { rotateY: 0, duration: 0.55, ease: "back.out(1.3)", clearProps: "transform" });
  }

  function reset() {
    form.reset();
    $$(".field.is-invalid", form).forEach((fl) => fl.classList.remove("is-invalid"));
    $$(".field__err", form).forEach((e) => (e.textContent = ""));
    fromStore(store.get());
    design = null;
    renderDesign();
    flip(ticket, form, () => f.name.focus({ preventScroll: true }));
  }
}
