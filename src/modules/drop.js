// Drop 01 campaign index: the tee names in a list; hovering one swaps the full-screen photo.
import { DROP } from "../data/drops.js";

export function initDrop(open) {
  const bg = document.getElementById("drop-bg");
  const list = document.getElementById("drop-list");
  const cap = document.getElementById("drop-cap");
  const ps = DROP.products;
  const wide = (p) => (p.id === "core-t-v1" ? "hero-island-of-fire" : `${p.id}-wide`);

  // photos load when the section gets close (the pinned intro sits in front of it)
  bg.innerHTML = ps.map((p, i) => `<picture><source media="(max-width: 860px)" data-srcset="/img/look/${p.id}.webp" /><img data-src="/img/look/${wide(p)}.webp" alt="" width="1920" height="1080" decoding="async"${i ? "" : ' class="is-on"'} /></picture>`).join("");
  list.innerHTML = ps
    .map((p, i) => `<li><button type="button" data-i="${i}" data-open="${p.id}" aria-label="${p.code} ${p.title}, ${p.status}"${i ? "" : ' class="is-on"'}>
      <span class="drop__code">${p.code}</span><span class="drop__name">${p.title}</span><span class="drop__price">${p.status === "Pre-order" ? "→" : "Soon"}</span>
    </button></li>`)
    .join("");

  const imgs = [...bg.querySelectorAll("img")];
  const btns = [...list.querySelectorAll("button")];
  const show = (i) => {
    imgs.forEach((im, k) => im.classList.toggle("is-on", k === i));
    btns.forEach((b, k) => b.classList.toggle("is-on", k === i));
    cap.textContent = `${ps[i].code} · ${ps[i].place}`;
  };
  show(0);
  const load = () => bg.querySelectorAll("[data-src], [data-srcset]").forEach((el) => {
    if (el.dataset.srcset) el.srcset = el.dataset.srcset;
    if (el.dataset.src) el.src = el.dataset.src;
    el.removeAttribute("data-src");
    el.removeAttribute("data-srcset");
  });
  const watch = () => new IntersectionObserver((entries, io) => {
    if (entries.some((e) => e.isIntersecting)) {
      load();
      io.disconnect();
    }
  }, { rootMargin: "120% 0px" }).observe(bg);
  if (document.readyState === "complete") requestAnimationFrame(watch);
  else window.addEventListener("load", () => requestAnimationFrame(watch), { once: true });

  btns.forEach((b) => {
    const i = +b.dataset.i;
    b.addEventListener("pointerenter", () => show(i));
    b.addEventListener("focus", () => show(i));
    b.addEventListener("click", () => open(b.dataset.open));
  });
}
