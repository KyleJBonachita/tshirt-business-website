// 03 Proseso: a sticky stage whose timeline is scrubbed by scrolling through the five steps
// (upload -> proof + stamp -> screen + squeegee -> cure, check, fold -> bag + delivery route).
import { renderShirt } from "./shirt.js";
import { renderLayers } from "./art.js";
import { DESIGNS } from "../data/designs.js";
import { STICKERS } from "../data/stickers.js";
import { gsap, ScrollTrigger, reduced } from "./motion.js";
import { $, $$ } from "./ui.js";

const STEP_NAMES = ["Send your design", "Proof in 24 hours", "We print it", "Cure, check, fold", "Delivered in Metro Manila"];

export function initProcess() {
  const stage = $("#stage");
  const steps = $$("#steps .step");
  const kape = DESIGNS.find((d) => d.id === "kape");
  const art = renderLayers(kape.front, "st");

  stage.innerHTML = `
    <div class="stage__grid"></div>
    <div class="st st-shirt">${renderShirt({ color: "gatas", fit: "regular", print: `<g mask="url(#st-print-mask)">${art}</g>`, label: "Milk-coloured T-shirt being printed" })}</div>
    <div class="st st-file"><div class="st-file__thumb"><svg viewBox="-66 -66 132 132">${STICKERS.kape.svg}</svg></div><p class="st-file__name">kape-kanto-logo-FINAL(2).png</p></div>
    <svg class="st st-cursor" viewBox="0 0 24 24"><path d="M4,2 L4,19 L8.5,14.8 L11.6,21.6 L14.4,20.4 L11.3,13.6 L17.5,13.6 Z" fill="#fff" stroke="#1a1814" stroke-width="1.6" stroke-linejoin="round"/></svg>
    <div class="st st-upload"><span>Uploading… <b class="st-upload__pct">0%</b></span><span class="st-upload__bar"><i></i></span></div>
    <div class="st st-proof">
      <div class="st-proof__head"><span>PROOF #0142</span><span>v1</span></div>
      <div class="st-proof__shirt">${renderShirt({ color: "gatas", fit: "regular", print: renderLayers(kape.front, "pf"), shadow: false, label: "Proof mockup" })}</div>
      <dl><div><dt>Blank</dt><dd>Sakto 220 · Gatas</dd></div><div><dt>Print</dt><dd>Front · 10 × 9 in</dd></div><div><dt>Inks</dt><dd>Red · Itim · Puti</dd></div></dl>
    </div>
    <div class="st st-stamp">APPROVED</div>
    <div class="st st-screen"></div>
    <div class="st st-inks"><span style="--c:#e5432a">Tinta Red</span><span style="--c:#1a1814">Itim</span><span style="--c:#faf7f0">Puti</span></div>
    <div class="st st-squeegee"><svg viewBox="0 0 300 60"><rect x="6" y="30" width="288" height="18" rx="5" class="squeegee__blade"/><rect x="22" y="8" width="256" height="26" rx="8" class="squeegee__handle"/><rect x="120" y="14" width="60" height="5" rx="2.5" class="squeegee__grip"/></svg></div>
    <div class="st st-heat"><svg viewBox="0 0 200 60"><path d="M40,58 C30,46 50,38 40,26 S50,10 40,2"/><path d="M100,58 C90,46 110,38 100,26 S110,10 100,2"/><path d="M160,58 C150,46 170,38 160,26 S170,10 160,2"/></svg></div>
    <div class="st st-thermo">160°C · curing</div>
    <ul class="st st-checks"><li><i>✓</i>Stretch test</li><li><i>✓</i>Wash test</li><li><i>✓</i>Count &amp; fold</li></ul>
    <div class="st st-pack">
      <div class="st st-bagback"></div>
      <div class="st st-folded"><svg viewBox="0 0 200 172">
        <defs><linearGradient id="fold-shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".2" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>
        <rect x="6" y="14" width="188" height="152" rx="10" fill="#eadfc8" stroke="#1a1814" stroke-width="2.5"/>
        <g transform="translate(100 102) scale(.5)">${STICKERS.kape.svg}</g>
        <rect x="6" y="14" width="188" height="152" rx="10" fill="url(#fold-shade)"/>
        <path d="M8,42 L42,42 L42,164 M192,42 L158,42 L158,164" fill="none" stroke="rgba(0,0,0,.2)" stroke-width="2"/>
        <path d="M68,14 C74,44 126,44 132,14" fill="#ddd1b8" stroke="#1a1814" stroke-width="2.5"/>
        <path d="M79,15 C85,33 115,33 121,15" fill="#8f8676"/>
      </svg></div>
      <div class="st st-bagfront"><b>Tinta &amp; Tela</b><span>handle with love</span></div>
      <div class="st st-flap"></div>
    </div>
    <div class="st st-route"><svg viewBox="0 0 600 120">
      <defs><clipPath id="st-route-clip"><rect id="st-route-reveal" x="0" y="0" width="0" height="120"/></clipPath></defs>
      <path id="st-route-path" class="st-route__line" clip-path="url(#st-route-clip)" d="M58,82 C150,24 236,112 330,62 S486,28 548,60"/>
      <rect x="12" y="64" width="46" height="34" rx="7" fill="#fbf7ef" stroke="#1a1814" stroke-width="2.5"/><text x="35" y="86" text-anchor="middle">T&amp;T</text>
      <path class="st-route__pin" d="M556,62 c-12,-16 -18,-24 -18,-32 a18,18 0 1,1 36,0 c0,8 -6,16 -18,32z"/><circle cx="556" cy="30" r="6" fill="#fbf7ef" stroke="#1a1814" stroke-width="2"/>
      <text class="hand-label" x="540" y="104" text-anchor="middle">your door!</text>
      <g id="st-rider"><g transform="translate(-20 -28)">
        <circle cx="8" cy="22" r="6" fill="#1a1814"/><circle cx="32" cy="22" r="6" fill="#1a1814"/>
        <path d="M8,22 L14,12 L28,12 L32,22 Z" fill="#e5432a" stroke="#1a1814" stroke-width="2" stroke-linejoin="round"/>
        <rect x="13" y="1" width="13" height="11" rx="2" fill="#c9a36f" stroke="#1a1814" stroke-width="2"/>
        <path d="M30,12 L35,4" stroke="#1a1814" stroke-width="2.6" stroke-linecap="round"/>
      </g></g>
    </svg></div>
    <div class="stage__label" id="stage-label">01 · ${STEP_NAMES[0]}</div>
    <div class="stage__progress" aria-hidden="true">${STEP_NAMES.map((_, i) => `<i class="${i ? "" : "is-on"}"></i>`).join("")}</div>`;

  const shirtSvg = $(".st-shirt svg", stage);
  shirtSvg.insertAdjacentHTML("afterbegin", `<defs><mask id="st-print-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600"><rect id="st-mask-rect" x="0" y="150" width="600" height="0" fill="#fff"/></mask></defs>`);

  const q = (s) => $(s, stage);
  const el = {
    shirt: q(".st-shirt"), file: q(".st-file"), cursor: q(".st-cursor"), upload: q(".st-upload"), bar: q(".st-upload__bar i"), pct: q(".st-upload__pct"),
    proof: q(".st-proof"), stamp: q(".st-stamp"), screen: q(".st-screen"), inks: q(".st-inks"), squeegee: q(".st-squeegee"),
    heat: q(".st-heat"), thermo: q(".st-thermo"), checks: q(".st-checks"), checkIcons: $$(".st-checks i", stage),
    bagback: q(".st-bagback"), folded: q(".st-folded"), bagfront: q(".st-bagfront"), flap: q(".st-flap"), route: q(".st-route"),
    mask: q("#st-mask-rect"), reveal: q("#st-route-reveal"), path: q("#st-route-path"), rider: q("#st-rider"),
  };
  const label = q("#stage-label");
  const dots = $$(".stage__progress i", stage);

  const pathLen = el.path.getTotalLength();
  const ride = { p: 0 };
  const placeRider = () => {
    const at = Math.max(0.001, ride.p) * pathLen;
    const a = el.path.getPointAtLength(at);
    const b = el.path.getPointAtLength(Math.min(pathLen, at + 2));
    el.rider.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(1)})`);
  };
  placeRider();

  gsap.set([el.file, el.cursor, el.upload, el.proof, el.stamp, el.screen, el.inks, el.squeegee, el.heat, el.thermo, el.checks, el.folded, el.bagback, el.bagfront, el.flap, el.route], { autoAlpha: 0 });
  const upl = { v: 0 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  tl
    // 1. upload
    .fromTo(el.file, { autoAlpha: 0, x: -60, y: -40, rotate: -14 }, { autoAlpha: 1, x: 0, y: 0, rotate: -4, duration: 0.6 }, 0.1)
    .fromTo(el.cursor, { autoAlpha: 0, x: 120, y: 120 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.5 }, 0.25)
    .to([el.file, el.cursor], { x: "+=120", y: "+=90", duration: 0.7, ease: "power2.inOut" }, 0.8)
    .fromTo(el.upload, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.95)
    .fromTo(upl, { v: 0 }, { v: 100, duration: 0.7, ease: "none", onUpdate: () => { el.bar.style.transform = `scaleX(${upl.v / 100})`; el.pct.textContent = `${Math.round(upl.v)}%`; } }, 1.0)
    .to(el.file, { scale: 0.2, autoAlpha: 0, duration: 0.35, ease: "power2.in" }, 1.6)
    .to([el.cursor, el.upload], { autoAlpha: 0, duration: 0.3 }, 1.7)
    // 2. proof + stamp
    .to(el.shirt, { xPercent: -22, scale: 0.88, duration: 0.6 }, 2.05)
    .fromTo(el.proof, { autoAlpha: 0, x: 90, rotate: 12 }, { autoAlpha: 1, x: 0, rotate: 3, duration: 0.6 }, 2.1)
    .fromTo(el.stamp, { autoAlpha: 0, scale: 2.6, rotate: -34 }, { autoAlpha: 1, scale: 1, rotate: -14, duration: 0.3, ease: "power4.in" }, 2.95)
    .fromTo(stage, { x: 0 }, { x: 4, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, 3.25)
    .to({}, { duration: 0.5 }, 3.4)
    // 3. screen + squeegee
    .to([el.proof, el.stamp], { autoAlpha: 0, x: 70, duration: 0.4, ease: "power2.in" }, 4.0)
    .to(el.shirt, { xPercent: 0, scale: 1, duration: 0.5 }, 4.0)
    .fromTo(el.screen, { autoAlpha: 0, y: -140 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 4.3)
    .fromTo(el.inks, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.4 }, 4.45)
    .fromTo(el.squeegee, { autoAlpha: 0, top: "16%" }, { autoAlpha: 1, duration: 0.2 }, 4.8)
    .to(el.squeegee, { top: "56%", duration: 0.85, ease: "power1.inOut" }, 5.0)
    .to(el.mask, { attr: { height: 270 }, duration: 0.85, ease: "power1.inOut" }, 5.0)
    .to([el.squeegee, el.screen, el.inks], { autoAlpha: 0, y: -60, duration: 0.4, ease: "power2.in" }, 5.65)
    // 4. cure, check, fold
    .fromTo(el.heat, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 6.0)
    .fromTo(el.thermo, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, 6.05)
    .fromTo(el.checks, { autoAlpha: 0, x: 50 }, { autoAlpha: 1, x: 0, duration: 0.4 }, 6.3);
  el.checkIcons.forEach((ic, i) => tl.fromTo(ic, { backgroundColor: "#f3ecdf", color: "rgba(0,0,0,0)" }, { backgroundColor: "#1f8a5b", color: "#ffffff", duration: 0.15 }, 6.6 + i * 0.22));
  tl
    .to(el.shirt, { scaleY: 0.4, scaleX: 0.55, yPercent: 16, autoAlpha: 0, duration: 0.45, ease: "power2.in" }, 7.2)
    .fromTo(el.folded, { autoAlpha: 0, scale: 0.6, y: -20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: "back.out(1.7)" }, 7.45)
    .to([el.heat, el.thermo, el.checks], { autoAlpha: 0, duration: 0.3 }, 7.6)
    // 5. bag + delivery
    .fromTo([el.bagback, el.bagfront], { autoAlpha: 0, y: 140 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 8.0)
    .to(el.folded, { yPercent: -6, scale: 0.84, duration: 0.45, ease: "power2.in" }, 8.4)
    .fromTo(el.flap, { autoAlpha: 0, scaleY: -1 }, { autoAlpha: 1, scaleY: 1, duration: 0.35, ease: "power2.inOut" }, 8.9)
    .fromTo(el.route, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 9.05)
    .fromTo(el.reveal, { attr: { width: 0 } }, { attr: { width: 600 }, duration: 0.85, ease: "none" }, 9.15)
    .fromTo(ride, { p: 0 }, { p: 1, duration: 0.85, ease: "power1.inOut", onUpdate: placeRider }, 9.15)
    .to({}, { duration: 0.1 }, 10);

  let current = 0;
  const setStep = (i) => {
    if (i === current) return;
    current = i;
    steps.forEach((s, j) => s.classList.toggle("is-active", j === i));
    dots.forEach((d, j) => d.classList.toggle("is-on", j <= i));
    label.textContent = `0${i + 1} · ${STEP_NAMES[i]}`;
  };

  ScrollTrigger.create({
    trigger: "#steps",
    start: "top 60%",
    end: "bottom 80%",
    scrub: reduced ? false : 0.7,
    animation: reduced ? undefined : tl,
    onUpdate: (self) => {
      const i = Math.min(4, Math.floor(self.progress * 5));
      if (reduced) tl.progress((i + 1) / 5);
      setStep(i);
    },
  });
  if (reduced) tl.progress(0.2);
}
