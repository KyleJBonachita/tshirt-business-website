// Smooth scrolling (Lenis) wired to GSAP's ticker, anchor links, and the shared scroll reveals.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export { gsap, ScrollTrigger };

const navOffset = () => -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 80) - 6;

export function initMotion() {
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.11, autoRaf: false });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Always hand Lenis a number measured from the real scroll position: element targets would also
  // apply the page's scroll-padding (double offset) and can use a stale position after a native scroll.
  const scrollTo = (target) => {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    const y = Math.max(0, typeof target === "number" ? target : el.getBoundingClientRect().top + window.scrollY + navOffset());
    if (lenis) return lenis.scrollTo(y, { duration: 1.3 });
    window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const id = a.getAttribute("href");
    const top = id === "#top" || id === "#";
    const el = top ? document.getElementById("main") : document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    scrollTo(top ? 0 : el);
    history.replaceState(null, "", top ? location.pathname : id);
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  });

  return { lenis, scrollTo, reveals, refresh: () => ScrollTrigger.refresh() };
}

function reveals() {
  if (reduced) return;
  document.querySelectorAll("[data-split]").forEach((el) => {
    const split = SplitText.create(el, { type: "words", mask: "words", wordsClass: "w" });
    gsap.from(split.words, { yPercent: 118, rotate: 4, duration: 1.15, ease: "expo.out", stagger: 0.055, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  const items = gsap.utils.toArray("[data-reveal]");
  gsap.set(items, { y: 36 });
  ScrollTrigger.batch(items, {
    start: "top 92%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.95, ease: "expo.out", stagger: 0.08, overwrite: true, clearProps: "transform" }),
  });
}
