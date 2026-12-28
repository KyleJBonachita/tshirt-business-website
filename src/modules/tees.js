// The tees: each card shows the model from the front and the back (drag the slider, like a shop window),
// the price, where to buy, sizes and the idea behind the print.
import { DROP, SIZES } from "../data/drops.js";
import { CONFIG } from "../config.js";
import { toast } from "./ui.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const peso = (n) => `<span class="peso">₱</span>${n.toLocaleString("en-PH")}.00`;

function stores(p) {
  const { shopee, tiktok } = CONFIG.shop;
  const link = (cls, name, url) => (url ? `<a class="store ${cls}" href="${url}" target="_blank" rel="noopener">${name}</a>` : `<span class="store ${cls}" aria-disabled="true">${name}<small>soon</small></span>`);
  return `${link("store--shopee", "Shopee", shopee)}${link("store--tiktok", "TikTok Shop", tiktok)}
    <button class="store store--mail" type="button" data-preorder="${p.id}">Pre-order by email</button>`;
}

export function initTees() {
  const grid = document.getElementById("tee-grid");
  grid.innerHTML = DROP.products
    .map((p) => `<article class="tee reveal" id="${p.id}" aria-labelledby="${p.id}-t">
      <div class="compare" data-compare>
        <img src="/img/look/${p.id}-front.webp" width="1080" height="1350" loading="lazy" decoding="async" alt="${esc(p.title)} tee from the front on a model, ${esc(p.place)}: small BAID logo on the chest" />
        <img class="compare__back" src="/img/look/${p.id}-back.webp" width="1080" height="1350" loading="lazy" decoding="async" alt="${esc(p.title)} tee from the back: the full print" />
        <input class="compare__range" type="range" min="0" max="100" value="50" step="1" aria-label="Slide between the front and the back of ${esc(p.title)}" />
        <span class="compare__bar" aria-hidden="true"></span>
        <span class="compare__knob" aria-hidden="true">‹ ›</span>
        <button class="compare__tag compare__tag--front" type="button" data-to="100">Front</button>
        <button class="compare__tag compare__tag--back" type="button" data-to="0">Back</button>
      </div>
      <div class="tee__side">
        <p class="tee__status">${esc(p.status)}</p>
        <p class="tee__price">${peso(p.price)}</p>
        <div class="tee__sizes" role="group" aria-label="Size">${SIZES.map((s) => `<button type="button" data-size="${s.size}" aria-pressed="false">${s.size}</button>`).join("")}</div>
        <p class="tee__where">Where to buy</p>
        <div class="stores">${stores(p)}</div>
      </div>
      <h3 class="tee__title" id="${p.id}-t">${esc(p.title)}</h3>
      <p class="tee__code">${p.code} · by BAID</p>
      <div class="tee__more">
        <details><summary>The idea</summary><p>${esc(p.story)}</p></details>
        <details><summary>Sizes and fit</summary>
          <table class="table"><thead><tr><th scope="col">Size</th><th scope="col">Width</th><th scope="col">Length</th></tr></thead>
          <tbody>${SIZES.map((s) => `<tr><td>${s.size}</td><td>${s.width} in</td><td>${s.length} in</td></tr>`).join("")}</tbody></table>
          <p>Measured flat. Black cotton, regular fit. The BAID logo is on the left chest; the print is 11 in wide on the back.</p>
        </details>
      </div>
    </article>`)
    .join("");

  grid.querySelectorAll("[data-compare]").forEach((c) => {
    const range = c.querySelector(".compare__range");
    const set = (v) => c.style.setProperty("--pos", v + "%");
    range.addEventListener("input", () => set(range.value));
    c.querySelectorAll("[data-to]").forEach((b) =>
      b.addEventListener("click", () => {
        const from = +range.value, to = +b.dataset.to, t0 = performance.now();
        const step = (t) => {
          const k = Math.min(1, (t - t0) / 500), e = 1 - Math.pow(1 - k, 3), v = Math.round(from + (to - from) * e);
          range.value = v;
          set(v);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      })
    );
  });

  grid.addEventListener("click", (e) => {
    const s = e.target.closest("[data-size]");
    if (s) {
      s.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b === s));
      return;
    }
    const pre = e.target.closest("[data-preorder]");
    if (!pre) return;
    const card = pre.closest(".tee"), p = DROP.products.find((x) => x.id === pre.dataset.preorder);
    const size = card.querySelector('[data-size][aria-pressed="true"]')?.dataset.size;
    if (!size) {
      toast("Pick your size first.");
      card.querySelector(".tee__sizes").animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 320 });
      return;
    }
    window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Pre-order: ${p.code} ${p.title}, size ${size}`)}`;
  });
}
