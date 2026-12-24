// Drop 01 product cards: front/back views, colourways, concept notes and one clear buy action.
import { DROP, LINES, SHADES } from "../data/drops.js";
import { CONFIG } from "../config.js";

const BASE = import.meta.env.BASE_URL;
const src = (id, shade, side) => `${BASE}img/${DROP.id}/${id}-${shade}-${side}.webp`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const alt = (p, shade, side) => `${p.title} (${p.code}) tee in ${SHADES[shade].name}, ${side}`;
const shadeName = (s) => `${SHADES[s].name} · ${SHADES[s].en}`;

// Buy on Shopee / TikTok once the stores exist; until then, reserve by Messenger or email.
function actions(p) {
  const { shopee, tiktok } = CONFIG.shop;
  const link = (url, label, primary) => `<a class="btn btn--sm ${primary ? "btn--accent" : "btn--line"}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
  if (shopee || tiktok) return [shopee && link(shopee, "Buy on Shopee", true), tiktok && link(tiktok, "TikTok Shop", !shopee)].filter(Boolean).join("");
  const subject = encodeURIComponent(`Reserve ${p.code} ${p.title}`);
  const reserve = CONFIG.messenger ? link(CONFIG.messenger, "Reserve on Messenger", true) : CONFIG.email ? `<a class="btn btn--sm btn--accent" href="mailto:${CONFIG.email}?subject=${subject}">Reserve by email</a>` : "";
  return `${reserve}<span class="product__note">Shopee and TikTok stores opening soon</span>`;
}

function card(p) {
  const first = p.shades[0];
  return `<article class="card product" id="${p.id}" data-line="${p.line}" style="--c:${LINES[p.line].color}" data-reveal>
    <div class="product__media">
      <img class="product__img" data-view="back" src="${src(p.id, first, "back")}" alt="${esc(alt(p, first, "back"))}" width="800" height="800" loading="lazy" decoding="async" />
      <img class="product__img" data-view="front" src="${src(p.id, first, "front")}" alt="${esc(alt(p, first, "front"))}" width="800" height="800" loading="lazy" decoding="async" data-hidden />
      <span class="chip">${p.code}</span>
      <div class="seg seg--float" role="group" aria-label="View">
        <button type="button" data-show="front" aria-pressed="false">Front</button>
        <button type="button" data-show="back" aria-pressed="true">Back</button>
      </div>
    </div>
    <div class="product__body">
      <div class="product__row"><h3 class="h3">${esc(p.title)}</h3><p class="price">₱${p.price.toLocaleString("en-PH")}</p></div>
      <p class="product__meta">${esc(p.meta)}</p>
      <div class="swatches" role="radiogroup" aria-label="Colour">
        ${p.shades.map((s, i) => `<button class="swatch" type="button" role="radio" aria-checked="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-shade="${s}" style="--s:${SHADES[s].hex}" aria-label="${SHADES[s].name} (${SHADES[s].en})" title="${shadeName(s)}"></button>`).join("")}
        <span class="product__shade">${shadeName(first)}</span>
      </div>
      <details class="concept"><summary>Read the concept</summary><p>${esc(p.concept)}</p></details>
      <div class="product__actions">${actions(p)}</div>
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
    const item = el.closest(".product");
    const p = byId[item.id];
    if (el.dataset.show) {
      item.querySelectorAll("[data-show]").forEach((b) => b.setAttribute("aria-pressed", b === el));
      item.querySelectorAll(".product__img").forEach((img) => img.toggleAttribute("data-hidden", img.dataset.view !== el.dataset.show));
      return;
    }
    const shade = el.dataset.shade;
    item.querySelectorAll("[data-shade]").forEach((b) => {
      b.setAttribute("aria-checked", b === el);
      b.tabIndex = b === el ? 0 : -1;
    });
    item.querySelectorAll(".product__img").forEach((img) => {
      img.src = src(p.id, shade, img.dataset.view);
      img.alt = alt(p, shade, img.dataset.view);
    });
    item.querySelector(".product__shade").textContent = shadeName(shade);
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
