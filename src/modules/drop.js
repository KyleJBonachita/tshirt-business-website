// Drop 01 product cards: front/back views, colourways, concept notes and buy links.
import { DROP, LINES, SHADES } from "../data/drops.js";
import { CONFIG } from "../config.js";

const BASE = import.meta.env.BASE_URL;
const src = (id, shade, side) => `${BASE}img/${DROP.id}/${id}-${shade}-${side}.webp`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const alt = (p, shade, side) => `${p.title} (${p.code}) tee in ${SHADES[shade].name}, ${side}`;

function buyLinks(p) {
  const link = (url, label) =>
    url ? `<a class="btn btn--sm btn--accent" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>` : `<span class="btn btn--sm btn--ghost" aria-disabled="true">${label} · soon</span>`;
  const mail = CONFIG.email ? `<a class="btn btn--sm btn--ghost" href="mailto:${CONFIG.email}?subject=${encodeURIComponent(`Reserve ${p.code} ${p.title}`)}">Reserve by email</a>` : "";
  return link(CONFIG.shop.shopee, "Shopee") + link(CONFIG.shop.tiktok, "TikTok Shop") + mail;
}

function card(p) {
  const shade = p.shades[0];
  return `<article class="product" id="${p.id}" data-line="${p.line}" style="--c:${LINES[p.line].color}" data-reveal>
    <div class="product__media">
      <img class="product__img" data-view="back" src="${src(p.id, shade, "back")}" alt="${esc(alt(p, shade, "back"))}" width="800" height="800" loading="lazy" decoding="async" />
      <img class="product__img" data-view="front" src="${src(p.id, shade, "front")}" alt="${esc(alt(p, shade, "front"))}" width="800" height="800" loading="lazy" decoding="async" data-hidden />
      <span class="product__code">${p.code}</span>
      <div class="product__views" role="group" aria-label="View">
        <button type="button" data-show="front" aria-pressed="false">Front</button>
        <button type="button" data-show="back" aria-pressed="true">Back</button>
      </div>
    </div>
    <div class="product__info">
      <div class="product__top"><h3 class="product__title">${esc(p.title)}</h3><p class="product__price">₱${p.price.toLocaleString("en-PH")}</p></div>
      <p class="product__meta">${esc(p.meta)}</p>
      <div class="product__shades" role="radiogroup" aria-label="Colour">
        ${p.shades.map((s, i) => `<button type="button" role="radio" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-shade="${s}" style="--s:${SHADES[s].hex}" aria-label="${SHADES[s].name} (${SHADES[s].en})" title="${SHADES[s].name} · ${SHADES[s].en}"></button>`).join("")}
        <span class="product__shade-name">${SHADES[shade].name} · ${SHADES[shade].en}</span>
      </div>
      <details class="product__concept"><summary>Concept</summary><p>${esc(p.concept)}</p></details>
      <div class="product__buy">${buyLinks(p)}</div>
    </div>
  </article>`;
}

export function initDrop() {
  const grid = document.getElementById("products");
  grid.innerHTML = DROP.products.map(card).join("");
  const byId = Object.fromEntries(DROP.products.map((p) => [p.id, p]));

  grid.addEventListener("click", (e) => {
    const el = e.target.closest("[data-show], [data-shade]");
    if (!el) return;
    const card = el.closest(".product");
    const p = byId[card.id];
    if (el.dataset.show) {
      card.querySelectorAll("[data-show]").forEach((b) => b.setAttribute("aria-pressed", b === el));
      card.querySelectorAll(".product__img").forEach((img) => img.toggleAttribute("data-hidden", img.dataset.view !== el.dataset.show));
    } else {
      const shade = el.dataset.shade;
      card.querySelectorAll("[data-shade]").forEach((b) => {
        b.setAttribute("aria-checked", b === el);
        b.tabIndex = b === el ? 0 : -1;
      });
      card.querySelectorAll(".product__img").forEach((img) => {
        img.src = src(p.id, shade, img.dataset.view);
        img.alt = alt(p, shade, img.dataset.view);
      });
      card.querySelector(".product__shade-name").textContent = `${SHADES[shade].name} · ${SHADES[shade].en}`;
    }
  });
  grid.addEventListener("keydown", (e) => {
    const b = e.target.closest("[data-shade]");
    if (!b || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const all = [...b.parentElement.querySelectorAll("[data-shade]")];
    const next = all[(all.indexOf(b) + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + all.length) % all.length];
    next.focus();
    next.click();
  });

  const filters = [...document.querySelectorAll("[data-filter]")];
  filters.forEach((f) =>
    f.addEventListener("click", () => {
      filters.forEach((x) => x.setAttribute("aria-pressed", x === f));
      grid.querySelectorAll(".product").forEach((c) => c.classList.toggle("is-out", f.dataset.filter !== "all" && c.dataset.line !== f.dataset.filter));
    })
  );
}
