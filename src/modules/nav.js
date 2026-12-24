// Floating nav: hides on scroll down, scroll progress, active-section squiggle, and the mobile menu.
import { $, $$ } from "./ui.js";
import { gsap, ScrollTrigger, reduced } from "./motion.js";

export function initNav(motion) {
  const nav = $("[data-nav]");
  const links = $$(".nav__links a");
  const marker = $(".nav__marker");
  const progress = $(".nav__progress span");
  const burger = $(".nav__burger");
  const menu = $("#menu");
  let lastY = window.scrollY;
  let active = null;

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
    if (!menu.classList.contains("is-open") && !nav.contains(document.activeElement)) {
      if (y > 420 && y > lastY + 6) nav.classList.add("is-hidden");
      else if (y < lastY - 6 || y < 420) nav.classList.remove("is-hidden");
    }
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  nav.addEventListener("focusin", () => nav.classList.remove("is-hidden"));
  onScroll();

  const place = () => {
    const a = links.find((l) => l.getAttribute("href") === "#" + active);
    links.forEach((l) => {
      l.classList.toggle("is-active", l === a);
      if (l === a) l.setAttribute("aria-current", "true");
      else l.removeAttribute("aria-current");
    });
    marker.style.opacity = a ? 1 : 0;
    if (a) {
      marker.style.width = `${a.offsetWidth - 20}px`;
      marker.style.transform = `translateX(${a.offsetLeft + 10}px)`;
    }
  };
  links.forEach((a) => {
    const id = a.getAttribute("href").slice(1);
    const sec = document.getElementById(id);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: "top 45%",
      end: "bottom 45%",
      onToggle: (self) => {
        if (self.isActive) active = id;
        else if (active === id) active = null;
        place();
      },
    });
  });
  window.addEventListener("resize", place);

  /* ---------- mobile menu ---------- */
  const focusables = () => [burger, ...$$("a, button", menu)];
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      menu.hidden = false;
      nav.classList.remove("is-hidden");
      requestAnimationFrame(() => menu.classList.add("is-open"));
      motion.lenis?.stop();
      document.body.style.overflow = "hidden";
      if (!reduced) gsap.fromTo($$(".menu__links a", menu), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.04, delay: 0.15 });
      setTimeout(() => $(".menu__links a", menu)?.focus(), 250);
    } else {
      menu.classList.remove("is-open");
      motion.lenis?.start();
      document.body.style.overflow = "";
      setTimeout(() => {
        if (!menu.classList.contains("is-open")) menu.hidden = true;
      }, 700);
    }
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  // Runs before the document-level anchor handler, so smooth scrolling is restarted in time.
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (!menu.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      setMenu(false);
      burger.focus();
    } else if (e.key === "Tab") {
      const f = focusables();
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && i === f.length - 1) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });
  window.matchMedia("(min-width: 1121px)").addEventListener("change", (m) => m.matches && setMenu(false));
}
