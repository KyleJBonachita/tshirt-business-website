// Hero lookbook: model photos in the arch frame, with thumbnails and a slow auto-advance.
import { DROP, LOOKS } from "../data/drops.js";

const BASE = import.meta.env.BASE_URL;
const src = (name, thumb) => `${BASE}img/lookbook/${name}${thumb ? "-thumb" : ""}.webp`;

export function initLook() {
  const slides = document.getElementById("look-slides");
  const thumbs = document.getElementById("look-thumbs");
  const cap = document.getElementById("look-cap");
  const look = document.getElementById("look");
  const byId = Object.fromEntries(DROP.products.map((p) => [p.id, p]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Only the first photo loads with the page; the rest load one step ahead of the slideshow.
  slides.innerHTML = LOOKS.map((l, i) => `<img ${i ? "data-src" : 'fetchpriority="high" src'}="${src(l.img)}" alt="${l.alt}" width="1080" height="1350" decoding="async"${i ? "" : ' class="is-on"'} />`).join("");
  thumbs.innerHTML = LOOKS.map((l, i) => `<button type="button" aria-label="Show ${byId[l.product].title}" aria-current="${i === 0}"><img src="${src(l.img, true)}" alt="" width="240" height="300" loading="lazy" /></button>`).join("");
  const imgs = [...slides.children];
  const btns = [...thumbs.children];
  let current = 0;
  let timer;
  const load = (k) => {
    const im = imgs[(k + LOOKS.length) % LOOKS.length];
    if (im.dataset.src) {
      im.src = im.dataset.src;
      delete im.dataset.src;
    }
  };

  function show(i) {
    current = (i + LOOKS.length) % LOOKS.length;
    load(current);
    if (document.readyState === "complete") load(current + 1);
    const p = byId[LOOKS[current].product];
    imgs.forEach((im, k) => im.classList.toggle("is-on", k === current));
    btns.forEach((b, k) => b.setAttribute("aria-current", k === current));
    cap.innerHTML = `<span class="chip">${p.code}</span><b>${p.title}</b><a href="#${p.id}">View tee →</a>`;
  }
  const play = () => {
    clearInterval(timer);
    if (!reduced) timer = setInterval(() => show(current + 1), 5500);
  };

  thumbs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    show(btns.indexOf(b));
    play();
  });
  look.addEventListener("pointerenter", () => clearInterval(timer));
  look.addEventListener("pointerleave", play);
  look.addEventListener("focusin", () => clearInterval(timer));
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : play()));
  window.addEventListener("baid:side", (e) => (e.detail === "wear" ? play() : clearInterval(timer)));

  show(0);
  play();
  window.addEventListener("load", () => load(1), { once: true });
}
