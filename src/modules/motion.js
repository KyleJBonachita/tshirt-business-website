// Smooth scrolling (Lenis) driven by GSAP's ticker, so ScrollTrigger and Lenis stay in step.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const WIDE = "(min-width: 961px)";
export let lenis = null;

export function initMotion() {
  if (reduced) return;
  lenis = new Lenis({ lerp: 0.1, anchors: true });
  if (import.meta.env.DEV) window.__lenis = lenis;
  document.documentElement.classList.add("has-lenis");
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollTo(target, offset = 0) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else (typeof target === "string" ? document.querySelector(target) : target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
}

export { gsap, ScrollTrigger };
