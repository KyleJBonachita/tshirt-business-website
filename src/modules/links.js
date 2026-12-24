// Official stores, social links and order contacts, all driven by config. Missing links show as "soon".
import { CONFIG } from "../config.js";

const STORES = [
  { key: "shopee", from: "shop", name: "Shopee", note: "Official store", badge: "S", color: "#ee4d2d" },
  { key: "tiktok", from: "shop", name: "TikTok Shop", note: "Live drops", badge: "T", color: "#111111" },
  { key: "facebook", from: "social", name: "Facebook", note: "Messages and updates", badge: "f", color: "#1877f2" },
  { key: "instagram", from: "social", name: "Instagram", note: "Lookbook", badge: "IG", color: "#d62976" },
];

export function initLinks() {
  document.getElementById("store-links").innerHTML = STORES.map((s) => {
    const url = CONFIG[s.from][s.key];
    const inner = `<span class="store__badge" style="--b:${s.color}">${s.badge}</span><span><b>${s.name}</b><small>${url ? s.note : "Opening soon"}</small></span>`;
    return url ? `<a class="card store" href="${url}" target="_blank" rel="noopener">${inner}</a>` : `<div class="card store is-soon">${inner}</div>`;
  }).join("");

  const follow = document.getElementById("foot-follow");
  const socials = Object.entries(CONFIG.social).filter(([, url]) => url);
  follow.insertAdjacentHTML("beforeend", socials.length ? socials.map(([k, url]) => `<a href="${url}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join("") : `<span class="foot__soon">Socials coming soon</span>`);

  const ctas = [];
  if (CONFIG.messenger) ctas.push(`<a class="btn btn--accent" href="${CONFIG.messenger}" target="_blank" rel="noopener">Message us on Messenger</a>`);
  if (CONFIG.email) ctas.push(`<a class="btn ${ctas.length ? "btn--line" : "btn--accent"}" href="mailto:${CONFIG.email}?subject=${encodeURIComponent("BAID Print order")}">Email ${CONFIG.email}</a>`);
  document.getElementById("order-ctas").innerHTML = ctas.join("");
}
