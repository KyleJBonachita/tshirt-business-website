// Drop 01 grid and the product details dialog (photos, size, pre-order, story). #<product-id> opens it.
import { DROP, SIZES } from "../data/drops.js";
import { CONFIG } from "../config.js";
import { toast } from "./ui.js";

const peso = (n) => "₱" + n.toLocaleString("en-PH");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const photos = (p) => [
  { src: `/img/look/${p.id}.webp`, thumb: `/img/look/${p.id}-640.webp`, alt: p.alt, label: p.place },
  { src: `/img/${DROP.id}/${p.id}-gabii-back.webp`, alt: `${p.title}, back of the tee`, label: "Back", flat: true },
  { src: `/img/${DROP.id}/${p.id}-gabii-front.webp`, alt: `${p.title}, front of the tee with the BAID logo`, label: "Front", flat: true },
];

export function initShop() {
  const list = document.getElementById("products");
  list.innerHTML = DROP.products
    .map((p) => `<li class="item" data-line="${p.line}">
      <button class="item__btn" type="button" data-open="${p.id}" aria-haspopup="dialog">
        <span class="item__media">
          <img src="/img/look/${p.id}-640.webp" width="640" height="800" loading="lazy" decoding="async" alt="${esc(p.alt)}" />
          <img class="item__alt" data-src="/img/${DROP.id}/${p.id}-gabii-back.webp" width="800" height="800" decoding="async" alt="" />
        </span>
        <span class="item__name">${esc(p.title)}</span>
        <span class="item__meta"><span>${p.code}</span><b>${peso(p.price)}</b></span>
      </button>
    </li>`)
    .join("");

  const dlg = document.getElementById("pd");
  const $ = (id) => document.getElementById(id);
  const img = $("pd-img");
  let current = null;
  let size = null;

  $("pd-size-table").innerHTML = `<thead><tr><th scope="col">Size</th><th scope="col">Width</th><th scope="col">Length</th></tr></thead>
    <tbody>${SIZES.map((s) => `<tr><td>${s.size}</td><td>${s.width}</td><td>${s.length}</td></tr>`).join("")}</tbody>`;

  const show = (ph) => {
    img.src = ph.src;
    img.alt = ph.alt;
    img.classList.toggle("is-flat", !!ph.flat);
  };

  function open(id) {
    const p = DROP.products.find((x) => x.id === id);
    if (!p) return;
    current = p;
    size = null;
    const ph = photos(p);
    $("pd-code").textContent = p.code;
    $("pd-title").textContent = p.title;
    $("pd-price").textContent = peso(p.price);
    $("pd-status").textContent = p.status;
    $("pd-story").textContent = p.story;
    $("pd-details").innerHTML = [...p.details, ["Photo", p.place]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    $("pd-thumbs").innerHTML = ph.map((x, i) => `<button type="button" data-ph="${i}" aria-pressed="${i === 0}" aria-label="${esc(x.label)}"><img src="${x.thumb || x.src}" alt="" width="60" height="75" /></button>`).join("");
    $("pd-sizes").innerHTML = SIZES.map((s) => `<button type="button" data-size="${s.size}" aria-pressed="false">${s.size}</button>`).join("");
    const { shopee, tiktok } = CONFIG.shop;
    $("pd-buy").innerHTML =
      shopee || tiktok
        ? [shopee && `<a class="btn btn--light" href="${shopee}" target="_blank" rel="noopener">Buy on Shopee</a>`, tiktok && `<a class="btn btn--line" href="${tiktok}" target="_blank" rel="noopener">TikTok Shop</a>`].filter(Boolean).join("")
        : `<button class="btn btn--light" type="button" id="pd-preorder">Pre-order</button><small>We'll reply by email to confirm. Shopee and TikTok Shop are opening soon.</small>`;
    show(ph[0]);
    if (!dlg.open) dlg.showModal();
    dlg.querySelector(".pd__info").scrollTop = 0;
    history.replaceState(null, "", "#" + p.id);
  }

  // the flat back view only shows on hover, so it loads on the first hover or focus
  const warm = (e) => {
    const alt = e.target.closest?.(".item__btn")?.querySelector("[data-src]");
    if (alt) { alt.src = alt.dataset.src; delete alt.dataset.src; }
  };
  list.addEventListener("pointerover", warm);
  list.addEventListener("focusin", warm);
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b) open(b.dataset.open);
  });
  $("pd-thumbs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ph]");
    if (!b) return;
    $("pd-thumbs").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
    show(photos(current)[+b.dataset.ph]);
  });
  $("pd-sizes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-size]");
    if (!b) return;
    size = b.dataset.size;
    $("pd-sizes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  });
  $("pd-buy").addEventListener("click", (e) => {
    if (!e.target.closest("#pd-preorder")) return;
    if (!size) return toast("Pick your size first.");
    const subject = `Pre-order: ${current.code} ${current.title}, size ${size}`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}`;
  });
  const close = () => dlg.close();
  $("pd-close").addEventListener("click", close);
  dlg.addEventListener("click", (e) => e.target === dlg && close());
  dlg.addEventListener("close", () => {
    history.replaceState(null, "", location.pathname + location.search);
    list.querySelector(`[data-open="${current?.id}"]`)?.focus({ preventScroll: true });
  });

  const fromHash = () => {
    const id = location.hash.slice(1);
    if (DROP.products.some((p) => p.id === id)) open(id);
  };
  window.addEventListener("hashchange", fromHash);
  fromHash();
}
