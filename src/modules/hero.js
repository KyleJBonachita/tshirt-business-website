// Hero collage: stickers slap down, a squeegee pulls the print onto the shirt, and the collage
// drifts with the pointer. Tapping the shirt re-prints it in another colourway.
import { renderShirt } from "./shirt.js";
import { heroArt, HERO_PALETTES } from "./art.js";
import { gsap, reduced } from "./motion.js";
import { $, $$ } from "./ui.js";

const MASK_TOP = 160;
const MASK_H = 252;

export function initHero(motion) {
  const host = $("#hero-shirt-svg");
  const button = $("#hero-shirt");
  const squeegee = $(".squeegee");
  let palette = 0;
  let busy = false;

  const print = `
    <g id="hero-art" mask="url(#hero-print-mask)">${heroArt(HERO_PALETTES[0], "hero-a")}</g>
    <g mask="url(#hero-sheen-mask)"><rect id="hero-sheen" x="-260" y="150" width="140" height="270" fill="url(#hero-sheen-grad)" transform="skewX(-18)"/></g>`;
  host.innerHTML = renderShirt({ color: "itim", fit: "boxy", print, id: "hero-root", label: "Black heavyweight T-shirt printed with a Maynila sunset badge" });
  const svg = host.querySelector("svg");
  svg.insertAdjacentHTML(
    "afterbegin",
    `<defs>
      <mask id="hero-print-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600"><rect id="hero-mask-rect" x="0" y="${MASK_TOP}" width="600" height="${reduced ? MASK_H : 0}" fill="#fff"/></mask>
      <mask id="hero-sheen-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600" style="mask-type:alpha"><use href="#hero-art"/></mask>
      <linearGradient id="hero-sheen-grad" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>`
  );
  const maskRect = svg.querySelector("#hero-mask-rect");
  const sheen = svg.querySelector("#hero-sheen");
  const art = svg.querySelector("#hero-art");

  // The blade sits ~6% below the top of the squeegee graphic, so offset it to track the mask edge.
  const pct = (y) => `${(y / 600) * 100 - 6.2}%`;
  const pull = () =>
    gsap
      .timeline()
      .set(maskRect, { attr: { height: 0 } })
      .set(squeegee, { top: pct(MASK_TOP), opacity: 0, y: -24, rotate: -3 })
      .to(squeegee, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" })
      .to(squeegee, { top: pct(MASK_TOP + MASK_H), rotate: 1, duration: 1.15, ease: "power2.inOut" })
      .to(maskRect, { attr: { height: MASK_H }, duration: 1.15, ease: "power2.inOut" }, "<")
      .to(squeegee, { opacity: 0, y: -46, rotate: 8, duration: 0.35, ease: "power2.in" })
      .fromTo(sheen, { attr: { x: -260 } }, { attr: { x: 720 }, duration: 0.95, ease: "power2.inOut" }, "-=0.25");

  button.addEventListener("click", () => {
    if (busy) return;
    palette = (palette + 1) % HERO_PALETTES.length;
    const swap = () => (art.innerHTML = heroArt(HERO_PALETTES[palette], `hero-${palette}`));
    if (reduced) return swap();
    busy = true;
    gsap.timeline({ onComplete: () => (busy = false) })
      .to(maskRect, { attr: { y: MASK_TOP + MASK_H, height: 0 }, duration: 0.35, ease: "power2.in" })
      .add(() => { swap(); gsap.set(maskRect, { attr: { y: MASK_TOP } }); })
      .add(pull());
  });

  initTapes(motion);
  if (reduced) return;

  // Entrance: headline lines rise, the collage builds up, then the first print is pulled.
  const intro = gsap.timeline({ delay: 0.1, onComplete: () => enableParallax() });
  const scribble = $(".scribble path");
  const len = scribble.getTotalLength();
  gsap.set(scribble, { strokeDasharray: len, strokeDashoffset: len });
  intro
    .to(".hero__line > span", { y: 0, duration: 1.15, ease: "expo.out", stagger: 0.12 })
    .fromTo("[data-hero-in]", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 0.35)
    .to(scribble, { strokeDashoffset: 0, duration: 0.8, ease: "power2.inOut" }, 0.9)
    .from(".hero__card", { scale: 0.86, rotate: -8, opacity: 0, duration: 1.1, ease: "expo.out" }, 0.15)
    .from(".hero__torn", { y: 70, rotate: -24, opacity: 0, duration: 0.9, ease: "back.out(1.5)" }, 0.45)
    .from(button, { y: 50, scale: 0.9, opacity: 0, duration: 1, ease: "expo.out" }, 0.3)
    .add(pull(), 0.85)
    .from([".sticker--gsm", ".sticker--wash", ".chips", ".note--collar"], {
      scale: 1.7, opacity: 0, rotate: () => gsap.utils.random(-28, 28), duration: 0.6, ease: "back.out(2.2)", stagger: 0.13,
    }, 1.75)
    .from(".hero__hint", { opacity: 0, y: 10, duration: 0.6 }, 2.5)
    .from(".scroll-badge", { scale: 0, rotate: -90, duration: 0.8, ease: "back.out(1.8)" }, 2.3);

  // Collage layers drift at different depths while scrolling away.
  $$("[data-depth]").forEach((el) => {
    gsap.to(el, { yPercent: -parseFloat(el.dataset.depth) * 26, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  });

  function enableParallax() {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const stage = $("[data-hero-stage]");
    const movers = $$("[data-depth]").map((el) => ({
      depth: parseFloat(el.dataset.depth),
      x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
      y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
    }));
    window.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      if (r.bottom < 0) return;
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      movers.forEach((m) => {
        m.x(dx * m.depth * 46);
        m.y(dy * m.depth * 36);
      });
    });
  }
}

// Two crossing tapes; they loop forever and speed up with scroll velocity.
function initTapes(motion) {
  const tweens = $$(".tape-band__track").map((track, i) => {
    const one = track.innerHTML;
    track.innerHTML = one.repeat(4);
    if (reduced) return null;
    return gsap.fromTo(track, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: i ? 46 : 38, ease: "none", repeat: -1 });
  }).filter(Boolean);
  if (!motion.lenis || !tweens.length) return;
  motion.lenis.on("scroll", ({ velocity }) => {
    const speed = Math.min(6, 1 + Math.abs(velocity) * 0.12);
    tweens.forEach((t) => {
      t.timeScale(speed);
      gsap.to(t, { timeScale: 1, duration: 1.2, ease: "power2.out", overwrite: true });
    });
  });
}
