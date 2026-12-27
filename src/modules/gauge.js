// The grit gauge (220 rough to 8000 polish) follows the page, the grain fades as you go,
// and the header turns solid after the intro and hides while scrolling down.
import { ScrollTrigger } from "./motion.js";

export function initGauge() {
  const links = [...document.querySelectorAll("[data-gauge]")];
  const nav = [...document.querySelectorAll(".top__nav a[href^='#']")];
  const gauge = document.querySelector(".gauge");
  const top = document.querySelector("[data-top]");
  const root = document.documentElement;

  links.forEach((a) => {
    const sec = document.getElementById(a.dataset.gauge);
    if (!sec) return;
    ScrollTrigger.create({
      trigger: sec,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (st) => {
        if (!st.isActive) return;
        links.forEach((x) => x.classList.toggle("is-on", x === a));
        nav.forEach((x) => x.classList.toggle("is-here", x.getAttribute("href") === "#" + a.dataset.gauge));
      },
    });
  });

  let lastY = 0;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (st) => {
      const p = st.progress;
      gauge.style.setProperty("--p", p.toFixed(4));
      root.style.setProperty("--grain", (0.5 - p * 0.38).toFixed(3));
      const y = st.scroll();
      top.classList.toggle("is-solid", y > 40);
      top.classList.toggle("is-hidden", y > window.innerHeight * 1.2 && y > lastY + 2 && !document.getElementById("menu").classList.contains("is-open"));
      if (y < lastY - 2) top.classList.remove("is-hidden");
      lastY = y;
    },
  });
}
