// 05 Gallery: sample designs on their blanks, pinned up like a moodboard. "Remix" opens one in the studio.
import { DESIGNS } from "../data/designs.js";
import { blankById, colorById } from "../data/shirts.js";
import { METHODS } from "../lib/pricing.js";
import { renderShirt } from "./shirt.js";
import { renderLayers } from "./art.js";
import { FIT_OF } from "./studio.js";
import { icon } from "./icons.js";
import { $ } from "./ui.js";

const CARD = { red: "var(--red)", mango: "var(--card)", blue: "var(--blue)", pink: "var(--pink)", green: "var(--green)" };
const TILT = [-2.2, 1.6, -1.2, 2.4, -1.8, 1.3];

export function initGallery(motion) {
  const grid = $("#gallery-grid");
  grid.innerHTML = DESIGNS.map((d, i) => {
    const b = blankById(d.blank);
    const c = colorById(d.color);
    return `<article class="g-card" style="--cc:${CARD[d.card]};--r:${TILT[i % TILT.length]}deg;--tr:${i % 2 ? 5 : -5}deg" data-reveal>
      <span class="tape" aria-hidden="true"></span>
      <div class="g-card__shirt">${renderShirt({ color: d.color, fit: FIT_OF[d.blank], print: renderLayers(d.front, `g-${d.id}`), label: `${d.title}: ${c.name} ${b.name} T-shirt` })}</div>
      <div class="g-card__tag">
        <div><h3>${d.title}</h3><span class="g-card__meta">${d.note} · ${b.name} ${b.gsm} · ${c.name} · ${METHODS[d.method].short}</span></div>
        <button type="button" class="btn btn--ink btn--sm g-card__remix" data-remix="${d.id}" aria-label="Remix ${d.title} in the studio">Remix ${icon("sparkles", 16)}</button>
      </div>
    </article>`;
  }).join("");
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-remix]");
    if (!b) return;
    window.dispatchEvent(new CustomEvent("tt:remix", { detail: { id: b.dataset.remix } }));
    motion.scrollTo("#studio");
  });
}
