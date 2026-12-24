// FAQ accordion: grid-row animation, multiple panels can stay open.
import { $, $$ } from "./ui.js";
import { ScrollTrigger } from "./motion.js";

export function initFaq() {
  let t;
  $$(".faq__item").forEach((item) => {
    const q = $(".faq__q", item);
    q.addEventListener("click", () => {
      const open = q.getAttribute("aria-expanded") !== "true";
      q.setAttribute("aria-expanded", open);
      item.classList.toggle("is-open", open);
      clearTimeout(t);
      t = setTimeout(() => ScrollTrigger.refresh(), 560);
    });
  });
}
