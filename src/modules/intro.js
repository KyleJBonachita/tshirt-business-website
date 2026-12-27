// The intro: BAID's mark is built as you scroll. Stone, then two strokes, then sparks, then the name.
// Pinned for three screens of scrolling; the chips and "Skip intro" jump around it.
import { gsap, reduced, scrollTo } from "./motion.js";

const NS = "http://www.w3.org/2000/svg";

export function initIntro() {
  const sec = document.getElementById("intro");
  const stage = sec.querySelector(".intro__stage");
  const steps = [...sec.querySelectorAll(".intro__step")];
  const chips = [...sec.querySelectorAll("[data-chip]")];
  const svg = sec.querySelector(".intro__mark");
  const q = (s) => svg.querySelectorAll(s);

  // little spark bits that fly off the main sparks
  const bits = svg.querySelector(".im-bits");
  const origin = document.createElementNS(NS, "g");
  origin.setAttribute("transform", "translate(38 -31)");
  bits.append(origin);
  const flying = Array.from({ length: 16 }, (_, i) => {
    const a = ((-95 + (i / 15) * 115 + (Math.random() * 10 - 5)) * Math.PI) / 180;
    const len = 2 + Math.random() * 4;
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x2", (Math.cos(a) * len).toFixed(2));
    l.setAttribute("y2", (Math.sin(a) * len).toFixed(2));
    origin.append(l);
    const d = 12 + Math.random() * 26;
    return { l, x: Math.cos(a) * d, y: Math.sin(a) * d + 6 };
  });

  const setChip = (i) => chips.forEach((c, k) => c.classList.toggle("is-on", k === i));
  setChip(0);

  if (reduced) {
    gsap.set(".im-stone, .im-grit, .im-spark", { strokeDashoffset: 0, opacity: 1 });
    gsap.set(".im-slash", { opacity: 1 });
    sec.classList.add("is-static");
    return;
  }

  // on load: the stone draws itself, the word comes up
  gsap.timeline({ delay: 0.15 })
    .to(q(".im-stone"), { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", onComplete: () => gsap.set(q(".im-stone"), { strokeDasharray: "none" }) })
    .to(q(".im-grit"), { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, "-=0.5")
    .from(steps[0].children, { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: "power3.out" }, 0.2);

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: sec,
      start: "top top",
      end: () => "+=" + window.innerHeight * 3,
      pin: stage,
      scrub: 0.7,
      onUpdate: (st) => setChip(Math.min(3, Math.floor(st.progress * 3.999))),
    },
  });

  const swap = (from, to, at) => {
    tl.to(steps[from], { autoAlpha: 0, y: -40, duration: 0.25 }, at);
    tl.fromTo(steps[to], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3 }, at + 0.18);
  };

  // 0 -> 1: two strokes cut across the stone
  tl.to(".intro__hint", { autoAlpha: 0, duration: 0.15 }, 0);
  swap(0, 1, 0.1);
  [1, 2].forEach((n, k) => {
    const at = 0.35 + k * 0.28;
    tl.fromTo(q(`.im-trail--${n}`), { opacity: 0, strokeDasharray: "0 200" }, { opacity: 0.9, strokeDasharray: "120 200", duration: 0.12 }, at)
      .to(q(`.im-trail--${n}`), { opacity: 0, duration: 0.12 }, at + 0.12)
      .fromTo(q(`.im-slash--${n}`), { opacity: 0, x: -26, y: -52 }, { opacity: 1, x: 0, y: 0, duration: 0.16, ease: "power3.out" }, at + 0.04)
      .to(svg, { x: k ? -6 : 6, duration: 0.03, ease: "power1.inOut" }, at + 0.18)
      .to(svg, { x: 0, duration: 0.08, ease: "elastic.out(1, 0.4)" }, at + 0.21);
  });

  // 1 -> 2: sparks
  swap(1, 2, 1.1);
  tl.to(".intro__glow", { opacity: 1, duration: 0.4 }, 1.25)
    .fromTo(q(".im-spark"), { opacity: 0 }, { opacity: 1, duration: 0.02, stagger: 0.06 }, 1.3)
    .to(q(".im-spark"), { strokeDashoffset: 0, duration: 0.25, stagger: 0.06, ease: "power2.out" }, 1.3);
  flying.forEach(({ l, x, y }, i) => {
    const at = 1.32 + (i % 5) * 0.03;
    tl.set(l, { opacity: 1 }, at).to(l, { x, y, opacity: 0, duration: 0.45 + (i % 4) * 0.05, ease: "power2.out" }, at);
  });

  // 2 -> 3: the name
  swap(2, 3, 2.1);
  tl.to(".intro__glow", { opacity: 0.45, scale: 1.15, duration: 0.6 }, 2.2)
    .to(svg, { scale: 1.04, duration: 0.6 }, 2.2)
    .to({}, { duration: 0.3 });

  const goStep = (i) => {
    const st = tl.scrollTrigger;
    scrollTo(st.start + (st.end - st.start) * (i / 3) + (i ? 4 : 0));
  };
  chips.forEach((c, i) => c.addEventListener("click", () => goStep(i)));
  sec.querySelector(".intro__skip").addEventListener("click", (e) => {
    e.preventDefault();
    scrollTo("#drop");
  });
}
