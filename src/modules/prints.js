// The prints: each artwork large, one after another while the section is pinned, with a loupe for the detail.
import { DROP } from "../data/drops.js";
import { gsap, reduced, WIDE } from "./motion.js";

const pad2 = (n) => String(n).padStart(2, "0");

export function initPrints() {
  const art = document.getElementById("prints-art");
  const info = document.getElementById("prints-info");
  const loupe = document.getElementById("loupe");
  const ps = DROP.products;
  document.getElementById("prints-total").textContent = pad2(ps.length);
  art.insertAdjacentHTML("afterbegin", ps.map((p, i) => `<img src="/img/art/${p.id}.webp" width="1150" height="${Math.round(1150 * p.art.ratio)}" loading="lazy" decoding="async" alt="${p.title}: the print artwork"${i ? "" : ' class="is-on"'} />`).join(""));
  info.innerHTML = ps
    .map((p, i) => `<article class="prints__item" aria-hidden="${i !== 0}">
      <p class="kicker">${p.code}</p>
      <h3>${p.title}</h3>
      <p>${p.story}</p>
      <div class="actions"><button class="btn btn--spark btn--sm" type="button" data-open="${p.id}">${p.status === "Pre-order" ? "Pre-order this tee" : "See the tee"}</button></div>
    </article>`)
    .join("");
  const imgs = [...art.querySelectorAll("img")];
  const items = [...info.children];
  const n = document.getElementById("prints-n");
  let active = 0;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    n.textContent = pad2(i + 1);
    items.forEach((it, k) => it.setAttribute("aria-hidden", k !== i));
    imgs.forEach((im, k) => im.classList.toggle("is-on", k === i));
  };

  const mm = gsap.matchMedia();
  mm.add(`${WIDE} and (prefers-reduced-motion: no-preference)`, () => {
    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: "#prints",
        pin: ".prints__pin",
        start: "top top",
        end: () => "+=" + window.innerHeight * (ps.length - 1) * 0.9,
        scrub: 0.6,
        onUpdate: (st) => setActive(Math.round(st.progress * (ps.length - 1))),
      },
    });
    for (let i = 1; i < ps.length; i++) {
      const at = i - 1;
      tl.fromTo(imgs[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power2.inOut" }, at + 0.15)
        .to(imgs[i - 1], { scale: 0.94, opacity: 0.25, duration: 0.7 }, at + 0.15)
        .to(items[i - 1], { autoAlpha: 0, y: -30, duration: 0.3 }, at + 0.15)
        .fromTo(items[i], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.35 }, at + 0.45);
    }
    tl.to({}, { duration: 0.2 });
    return () => gsap.set([...imgs, ...items], { clearProps: "all" });
  });

  // small screens and reduced motion: arrows step through the prints
  const narrow = () => !window.matchMedia(WIDE).matches || reduced;
  const count = document.querySelector(".prints__count");
  count.insertAdjacentHTML("beforeend", `<span class="prints__arrows"><button type="button" data-step="-1" aria-label="Previous print">←</button><button type="button" data-step="1" aria-label="Next print">→</button></span>`);
  count.addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b || !narrow()) return;
    const i = (active + +b.dataset.step + ps.length) % ps.length;
    items.forEach((it, k) => gsap.set(it, { autoAlpha: k === i ? 1 : 0, y: 0 }));
    setActive(i);
  });

  // the loupe: a 2.4x lens over the print under the pointer
  const ZOOM = 2.4;
  art.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const im = imgs[active];
    const box = art.getBoundingClientRect();
    const r = Math.min(box.width / im.naturalWidth, box.height / im.naturalHeight) || 0;
    const w = im.naturalWidth * r, h = im.naturalHeight * r, ox = (box.width - w) / 2, oy = (box.height - h) / 2;
    const x = e.clientX - box.left, y = e.clientY - box.top;
    const inside = r && x > ox && x < ox + w && y > oy && y < oy + h;
    loupe.classList.toggle("is-on", !!inside);
    if (!inside) return;
    const L = loupe.offsetWidth / 2;
    loupe.style.left = x + "px";
    loupe.style.top = y + "px";
    loupe.style.backgroundImage = `url(${im.currentSrc || im.src})`;
    loupe.style.backgroundSize = `${w * ZOOM}px ${h * ZOOM}px`;
    loupe.style.backgroundPosition = `${L - (x - ox) * ZOOM}px ${L - (y - oy) * ZOOM}px`;
  });
  art.addEventListener("pointerleave", () => loupe.classList.remove("is-on"));
}
