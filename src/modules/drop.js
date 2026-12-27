// Drop 01: one row per tee (on-model photo, flat back and front), its story, sizes and one clear buy action.
import { DROP, LINES, SIZES } from "../data/drops.js";
import { CONFIG } from "../config.js";

const BASE = import.meta.env.BASE_URL;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const VIEWS = [
  ["model", "On model", (p) => `${BASE}img/lookbook/${p.id}-model.webp`, (p) => `Model wearing the ${p.title} tee, back view`],
  ["back", "Back", (p) => `${BASE}img/${DROP.id}/${p.id}-gabii-back.webp`, (p) => `${p.title} (${p.code}), back of the black tee`],
  ["front", "Front", (p) => `${BASE}img/${DROP.id}/${p.id}-gabii-front.webp`, (p) => `${p.title} (${p.code}), front with the BAID logo on the left chest`],
];

// Buy on Shopee / TikTok once the stores exist; until then, reserve by Messenger or email.
function actions(p) {
  const { shopee, tiktok } = CONFIG.shop;
  const link = (url, label, primary) => `<a class="btn ${primary ? "btn--accent" : "btn--line"}" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
  if (shopee || tiktok) return [shopee && link(shopee, "Buy on Shopee", true), tiktok && link(tiktok, "TikTok Shop", !shopee)].filter(Boolean).join("");
  const subject = encodeURIComponent(`Pre-order ${p.code} ${p.title}`);
  const reserve = CONFIG.messenger ? link(CONFIG.messenger, "Pre-order on Messenger", true) : CONFIG.email ? `<a class="btn btn--accent" href="mailto:${CONFIG.email}?subject=${subject}">Pre-order by email</a>` : "";
  return `${reserve}<span class="product__note">Shopee and TikTok stores opening soon</span>`;
}

function row(p) {
  return `<article class="card product" id="${p.id}" data-line="${p.line}" style="--c:${LINES[p.line].color}" data-reveal>
    <div class="product__media">
      ${VIEWS.map(([v, , url, alt], i) => `<img class="product__img${v === "model" ? "" : " product__img--flat"}" data-view="${v}" ${i ? "data-src" : "src"}="${url(p)}" alt="${esc(alt(p))}" width="${v === "model" ? 1080 : 800}" height="${v === "model" ? 1350 : 800}" loading="lazy" decoding="async"${i ? " data-hidden" : ""} />`).join("")}
      <div class="seg seg--float" role="group" aria-label="Photo">
        ${VIEWS.map(([v, label], i) => `<button type="button" data-show="${v}" aria-pressed="${i === 0}">${label}</button>`).join("")}
      </div>
    </div>
    <div class="product__body">
      <div class="product__tags"><span class="chip">${p.code}</span><span class="chip chip--status">${p.status}</span></div>
      <h3 class="product__title">${esc(p.title)}</h3>
      <p class="product__lead">${esc(p.lead)}</p>
      <p class="product__concept">${esc(p.concept)}</p>
      <dl class="product__details">${p.details.map(([k, v]) => `<dt class="label">${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
      <div class="product__buyrow">
        <p class="product__price">₱${p.price.toLocaleString("en-PH")}</p>
        <div class="product__sizes" aria-label="Sizes">${SIZES.map((s) => `<span>${s.size}</span>`).join("")}<a href="#sizes">Size guide</a></div>
      </div>
      <div class="product__actions">${actions(p)}</div>
    </div>
  </article>`;
}

export function initDrop() {
  const grid = document.getElementById("products");
  grid.innerHTML = DROP.products.map(row).join("");

  grid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-show]");
    if (!b) return;
    const item = b.closest(".product");
    item.querySelectorAll("[data-show]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    item.querySelectorAll(".product__img").forEach((img) => {
      const on = img.dataset.view === b.dataset.show;
      if (on && img.dataset.src) {
        img.src = img.dataset.src;
        delete img.dataset.src;
      }
      img.toggleAttribute("data-hidden", !on);
    });
  });

  const filters = [...document.querySelectorAll("[data-filter]")];
  filters.forEach((f) =>
    f.addEventListener("click", () => {
      filters.forEach((x) => x.setAttribute("aria-pressed", x === f));
      grid.querySelectorAll(".product").forEach((c) => c.classList.toggle("is-out", f.dataset.filter !== "all" && c.dataset.line !== f.dataset.filter));
    })
  );

  document.getElementById("size-table").innerHTML = `<caption class="label">Inches, measured flat</caption>
    <thead><tr><th scope="col">Size</th><th scope="col">Width</th><th scope="col">Length</th></tr></thead>
    <tbody>${SIZES.map((s) => `<tr><td>${s.size}</td><td>${s.width}</td><td>${s.length}</td></tr>`).join("")}</tbody>`;
}
