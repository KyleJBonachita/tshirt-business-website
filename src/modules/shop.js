// The tees: flip cards (back first, the story side) on a rail, and the product dialog. #<product-id> opens it.
import { DROP, SIZES } from "../data/drops.js";
import { CONFIG } from "../config.js";
import { toast } from "./ui.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const peso = (n) => `<span class="peso">₱</span>${n.toLocaleString("en-PH")}`;
const flat = (p, side) => `/img/${DROP.id}/${p.id}-gabii-${side}.webp`;
const photos = (p) => [
  { src: `/img/look/${p.id}.webp`, thumb: `/img/look/${p.id}-640.webp`, alt: p.alt, label: p.place },
  { src: `/img/art/${p.id}.webp`, alt: `${p.title}, the print artwork`, label: "The print", kind: "art" },
  { src: flat(p, "back"), alt: `${p.title}, back of the tee`, label: "Back", kind: "flat" },
  { src: flat(p, "front"), alt: `${p.title}, front of the tee with the BAID logo`, label: "Front", kind: "flat" },
];

export function initShop() {
  const rail = document.getElementById("rail");
  rail.innerHTML = DROP.products
    .map((p) => `<article class="tee" data-id="${p.id}">
      <div class="tee__card">
        <div class="tag" aria-hidden="true">${p.code}<b>${p.status === "Pre-order" ? peso(p.price) : "Soon"}</b>${p.status === "Pre-order" ? "Pre-order" : "Coming"}</div>
        <div class="tee__in">
          <div class="tee__face tee__face--back"><small>Back</small><img src="${flat(p, "back")}" width="800" height="800" loading="lazy" decoding="async" alt="${esc(p.title)}, back of the black tee" /></div>
          <div class="tee__face tee__face--front"><small>Front</small><img src="${flat(p, "front")}" width="800" height="800" loading="lazy" decoding="async" alt="${esc(p.title)}, front with the BAID logo" /></div>
        </div>
      </div>
      <div class="tee__meta">
        <span class="tee__code">${p.code}</span>
        <h3 class="tee__name">${esc(p.title)}</h3>
        <span class="tee__price">${p.status === "Pre-order" ? peso(p.price) : esc(p.status)}</span>
      </div>
      <div class="tee__actions">
        <button class="btn btn--line btn--sm" type="button" data-flip aria-pressed="false">Flip</button>
        <button class="btn btn--spark btn--sm" type="button" data-open="${p.id}">Details</button>
      </div>
    </article>`)
    .join("");

  rail.addEventListener("click", (e) => {
    const f = e.target.closest("[data-flip]");
    if (!f) return;
    const tee = f.closest(".tee");
    tee.classList.toggle("is-flipped");
    f.setAttribute("aria-pressed", tee.classList.contains("is-flipped"));
  });
  document.querySelectorAll("[data-rail]").forEach((b) =>
    b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.rail * Math.min(rail.clientWidth * 0.8, 900), behavior: "smooth" }))
  );

  // ---- product dialog ----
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
    img.className = "pd__img" + (ph.kind ? ` is-${ph.kind}` : "");
  };

  function open(id) {
    const p = DROP.products.find((x) => x.id === id);
    if (!p) return;
    current = p;
    size = null;
    const ph = photos(p);
    $("pd-code").textContent = p.code;
    $("pd-title").textContent = p.title;
    $("pd-price").innerHTML = peso(p.price);
    $("pd-status").textContent = p.status;
    $("pd-story").textContent = p.story;
    $("pd-details").innerHTML = [...p.details, ["Photo", p.place]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
    $("pd-thumbs").innerHTML = ph.map((x, i) => `<button type="button" data-ph="${i}" aria-pressed="${i === 0}" aria-label="${esc(x.label)}"><img src="${x.thumb || x.src}" alt="" width="58" height="72" /></button>`).join("");
    $("pd-sizes").innerHTML = SIZES.map((s) => `<button type="button" data-size="${s.size}" aria-pressed="false">${s.size}</button>`).join("");
    const { shopee, tiktok } = CONFIG.shop;
    const soon = p.status !== "Pre-order";
    $("pd-buy").innerHTML = soon
      ? `<button class="btn btn--line" type="button" id="pd-notify">Tell me when it drops</button><small>This one is still being finished.</small>`
      : shopee || tiktok
        ? [shopee && `<a class="btn btn--spark" href="${shopee}" target="_blank" rel="noopener">Buy on Shopee</a>`, tiktok && `<a class="btn btn--line" href="${tiktok}" target="_blank" rel="noopener">TikTok Shop</a>`].filter(Boolean).join("")
        : `<button class="btn btn--spark" type="button" id="pd-preorder">Pre-order</button><small>We'll reply by email to confirm. Shopee and TikTok Shop are opening soon.</small>`;
    show(ph[0]);
    if (!dlg.open) dlg.showModal();
    dlg.querySelector(".pd__info").scrollTop = 0;
    history.replaceState(null, "", "#" + p.id);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b && !b.closest("#drop-list")) open(b.dataset.open);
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
    const pre = e.target.closest("#pd-preorder"), notify = e.target.closest("#pd-notify");
    if (!pre && !notify) return;
    if (pre && !size) return toast("Pick your size first.");
    const subject = pre ? `Pre-order: ${current.code} ${current.title}, size ${size}` : `Tell me when ${current.code} ${current.title} drops`;
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}`;
  });
  $("pd-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());
  dlg.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));

  const fromHash = () => {
    const id = location.hash.slice(1);
    if (DROP.products.some((p) => p.id === id)) open(id);
  };
  window.addEventListener("hashchange", fromHash);
  fromHash();
  return open;
}
