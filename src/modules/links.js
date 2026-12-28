// Store links, socials and order contacts, all from config. Missing links show as "soon".
import { CONFIG } from "../config.js";

export function initLinks() {
  const stores = document.getElementById("store-links");
  if (stores) {
    const list = [["Shopee", CONFIG.shop.shopee], ["TikTok Shop", CONFIG.shop.tiktok]];
    stores.innerHTML =
      list.map(([name, url]) => (url ? `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>` : `<li class="foot__soon">${name}: soon</li>`)).join("") +
      (CONFIG.email ? `<li><a href="mailto:${CONFIG.email}?subject=${encodeURIComponent("BAID Drop 01 pre-order")}">Pre-order by email</a></li>` : "");
  }
  const follow = document.getElementById("foot-follow");
  if (follow) {
    const socials = Object.entries(CONFIG.social).filter(([, url]) => url);
    follow.insertAdjacentHTML("beforeend", socials.length ? socials.map(([k, url]) => `<a href="${url}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join("") : `<span class="foot__soon">Socials coming soon</span>`);
  }
  const ctas = document.getElementById("order-ctas");
  if (ctas) {
    const out = [];
    if (CONFIG.messenger) out.push(`<a class="btn btn--sun" href="${CONFIG.messenger}" target="_blank" rel="noopener">Message us on Messenger</a>`);
    if (CONFIG.email) out.push(`<a class="btn ${out.length ? "btn--line" : "btn--sun"}" href="mailto:${CONFIG.email}?subject=${encodeURIComponent("BAID Print order")}">Email ${CONFIG.email}</a>`);
    ctas.innerHTML = out.join("");
  }
}
