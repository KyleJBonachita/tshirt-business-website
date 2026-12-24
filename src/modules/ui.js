// Small DOM helpers shared by the sections.
import { gsap, reduced } from "./motion.js";
import { luminance } from "./shirt.js";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// role="radio" buttons with roving tabindex and arrow-key selection.
export function radioGroup(container, onSelect) {
  const items = () => $$('[role="radio"]', container);
  const mark = (el) => items().forEach((b) => {
    const on = b === el;
    b.setAttribute("aria-checked", on);
    b.tabIndex = on ? 0 : -1;
  });
  const select = (el, focus) => {
    mark(el);
    if (focus) el.focus();
    onSelect?.(el.dataset.value, el);
  };
  container.addEventListener("click", (e) => {
    const b = e.target.closest('[role="radio"]');
    if (b && container.contains(b)) select(b);
  });
  container.addEventListener("keydown", (e) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      select(list[(i + d + list.length) % list.length], true);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      select(list[e.key === "Home" ? 0 : list.length - 1], true);
    }
  });
  return { set: (value) => { const el = items().find((b) => b.dataset.value === value); if (el) mark(el); } };
}

export const swatchHTML = (c, checked) =>
  `<button type="button" class="swatch${luminance(c.hex) > 0.45 ? " is-light" : ""}" role="radio" aria-checked="${checked}" tabindex="${checked ? 0 : -1}" data-value="${c.id}" style="--c:${c.hex}" aria-label="${c.name}, ${c.en}" title="${c.name} · ${c.en}"></button>`;

let toastTimer;
export const hideToast = () => $("#toast").classList.remove("is-on");
export function toast(message, { action, onAction, ms = 4200 } = {}) {
  const el = $("#toast");
  el.replaceChildren();
  const span = document.createElement("span");
  span.textContent = message;
  el.append(span);
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = action;
    b.addEventListener("click", () => {
      onAction?.();
      el.classList.remove("is-on");
    });
    el.append(b);
  }
  el.classList.add("is-on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-on"), ms);
}

export function countTo(el, to, fmt = (n) => Math.round(n).toLocaleString("en-PH"), duration = 0.7) {
  const from = Number(el.dataset.v ?? 0);
  el.dataset.v = to;
  el._tw?.kill();
  if (reduced || from === to) {
    el.textContent = fmt(to);
    return;
  }
  const o = { v: from };
  el._tw = gsap.to(o, { v: to, duration, ease: "power3.out", onUpdate: () => (el.textContent = fmt(o.v)) });
}

export const fillRange = (input) =>
  input.style.setProperty("--fill", `${((input.value - input.min) / (input.max - input.min)) * 100}%`);

export function onceVisible(el, fn, rootMargin = "0px 0px -15% 0px") {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      fn();
    }
  }, { rootMargin });
  io.observe(el);
}
