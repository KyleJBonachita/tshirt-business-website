// 07 Saan: a hex map of Metro Manila's 17 LGUs (stylised, roughly geographic) and an area checker.
import { LGUS, ZONES, STUDIO, lookupArea, suggest, lguById, areasFor } from "../lib/coverage.js";
import { DELIVERY, peso } from "../lib/pricing.js";
import { esc } from "./art.js";
import { $, $$ } from "./ui.js";
import { icon } from "./icons.js";
import { gsap, reduced } from "./motion.js";

const R = 42;
const W = Math.sqrt(3) * R;
const VS = 1.5 * R;
const OX = 122;
const OY = 64;
const centerOf = (l) => [OX + (l.col + (l.row % 2 ? 0.5 : 0)) * W, OY + l.row * VS];
const hex = (cx, cy, s) => Array.from({ length: 6 }, (_, i) => {
  const a = ((60 * i - 30) * Math.PI) / 180;
  return `${(cx + s * Math.cos(a)).toFixed(1)},${(cy + s * Math.sin(a)).toFixed(1)}`;
}).join(" ");

export function initCoverage() {
  const svg = $("#map");
  const info = $("#map-info");
  const input = $("#area-input");
  const list = $("#area-list");
  const result = $("#area-result");

  const waves = [[30, 150], [62, 210], [26, 268], [70, 330], [34, 392], [80, 448], [376, 478], [420, 462]]
    .map(([x, y]) => `<path class="map__wave" d="M${x},${y} q7,-6 14,0 t14,0"/>`).join("");
  svg.setAttribute("viewBox", "0 0 470 500");
  svg.innerHTML = `
    <path class="map__water" d="M0,92 C40,86 84,92 108,100 C120,118 116,138 120,150 C134,156 148,162 150,180 C152,200 146,214 156,226 C172,232 186,244 186,266 C186,288 210,296 220,316 C222,334 206,346 186,350 C176,370 182,392 176,410 C160,418 148,430 146,452 C144,470 150,486 146,500 L0,500 Z"/>
    <path class="map__water" d="M318,500 C330,452 388,424 470,434 L470,500 Z"/>
    ${waves}
    <text class="map__label" transform="translate(48 330) rotate(-78)" text-anchor="middle">Manila Bay</text>
    <text class="map__label" x="412" y="490" text-anchor="middle" style="font-size:15px">Laguna de Bay</text>
    <g class="map__compass" transform="translate(436 46)"><circle r="17" fill="#fbf7ef" stroke="#1a1814" stroke-width="2"/><path d="M0,-11 L5,4 L0,1 L-5,4 Z" fill="#e5432a" stroke="#1a1814" stroke-width="1.4" stroke-linejoin="round"/><text y="-21" text-anchor="middle">N</text></g>
    ${LGUS.map((l) => {
      const [x, y] = centerOf(l);
      const studio = l.id === STUDIO.lgu;
      return `<g class="hex hex--${l.zone}" data-id="${l.id}" tabindex="0" role="button" aria-label="${l.name}: ${ZONES[l.zone].label.toLowerCase()} delivery${studio ? ". Our studio is here" : ""}">
        <polygon class="hex__shadow" points="${hex(x + 3, y + 4, R - 2.5)}"/>
        <g class="hex__face"><polygon points="${hex(x, y, R - 2.5)}"/><text x="${x.toFixed(1)}" y="${(y + (studio ? 12 : 4)).toFixed(1)}" text-anchor="middle">${l.name}</text>
        ${studio ? `<circle class="hex__studio" cx="${x.toFixed(1)}" cy="${(y - 9).toFixed(1)}" r="8"/><path d="M${(x - 3.5).toFixed(1)},${(y - 9).toFixed(1)} l2.5,2.5 l5,-5" fill="none" stroke="#1a1814" stroke-width="2" stroke-linecap="round"/>` : ""}</g>
      </g>`;
    }).join("")}
    <path class="map__route" id="map-route" d=""/>
    <g class="map__rider" id="map-rider" opacity="0"><circle r="8"/><path d="M-3.5,0.5 l2.5,2.5 l4.5,-5" fill="none" stroke="#1a1814" stroke-width="2" stroke-linecap="round"/></g>`;

  const route = $("#map-route", svg);
  const rider = $("#map-rider", svg);
  const hexes = $$(".hex", svg);
  let tween;

  function showLgu(l, area, fromSearch) {
    hexes.forEach((h) => h.classList.toggle("is-active", h.dataset.id === l.id));
    const z = ZONES[l.zone];
    const spots = areasFor(l.id, 3);
    info.innerHTML = `<h3>${area ? `${esc(area)}, ` : ""}${l.name}<span class="map-info__zone map-info__zone--${l.zone}">${z.label}</span></h3>
      <p>${l.id === STUDIO.lgu ? "Our studio is here, so pickup in Sampaloc is free and fittings are by appointment. " : ""}${z.eta}</p>
      <p>Delivery is free on ${DELIVERY.freeFrom}+ pieces, otherwise ${peso(DELIVERY.fee)}.${spots.length ? ` Regular drops: ${spots.join(", ")}.` : ""}</p>`;
    drawRoute(l);
    if (fromSearch && !reduced) gsap.fromTo($(`.hex[data-id="${l.id}"] .hex__face`, svg), { scale: 1 }, { scale: 1.12, yoyo: true, repeat: 1, duration: 0.18, transformOrigin: "50% 50%" });
  }

  function drawRoute(l) {
    tween?.kill();
    if (l.id === STUDIO.lgu) {
      route.setAttribute("d", "");
      rider.setAttribute("opacity", 0);
      return;
    }
    const [x1, y1] = centerOf(lguById(STUDIO.lgu));
    const [x2, y2] = centerOf(l);
    const mx = (x1 + x2) / 2 + (y2 - y1) * 0.25;
    const my = (y1 + y2) / 2 - (x2 - x1) * 0.25;
    route.setAttribute("d", `M${x1.toFixed(1)},${(y1 - 9).toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${(y2 - 15).toFixed(1)}`);
    const len = route.getTotalLength();
    const place = (p) => {
      const pt = route.getPointAtLength(p * len);
      rider.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    };
    rider.setAttribute("opacity", 1);
    if (reduced) return place(1);
    const o = { p: 0 };
    tween = gsap.to(o, { p: 1, duration: 1.1, ease: "power2.inOut", onUpdate: () => place(o.p) });
  }

  svg.addEventListener("click", (e) => {
    const h = e.target.closest(".hex");
    if (h) showLgu(lguById(h.dataset.id));
  });
  svg.addEventListener("keydown", (e) => {
    const h = e.target.closest(".hex");
    if (h && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      showLgu(lguById(h.dataset.id));
    }
  });

  /* ---------- area checker (combobox) ---------- */
  let items = [];
  let active = -1;
  const close = () => {
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    active = -1;
  };
  const paint = () => {
    $$("li", list).forEach((li, i) => li.setAttribute("aria-selected", i === active));
    if (active >= 0) input.setAttribute("aria-activedescendant", `area-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
  };
  input.addEventListener("input", () => {
    items = suggest(input.value);
    active = -1;
    if (!items.length) return close();
    list.innerHTML = items.map((s, i) => `<li role="option" id="area-opt-${i}" aria-selected="false" data-i="${i}">${esc(s.label)}<small>${ZONES[s.lgu.zone].label}</small></li>`).join("");
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (list.hidden || !items.length) return;
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      paint();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0) choose(items[active]);
      else run(input.value);
    } else if (e.key === "Escape") close();
  });
  input.addEventListener("blur", () => setTimeout(close, 150));
  list.addEventListener("pointerdown", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    e.preventDefault();
    choose(items[+li.dataset.i]);
  });
  $("#area-go").addEventListener("click", () => run(input.value));

  function choose(s) {
    input.value = s.label;
    close();
    run(s.label);
  }

  function run(q) {
    const r = lookupArea(q);
    close();
    if (!r) {
      result.innerHTML = "";
      return input.focus();
    }
    const card = (kind, ic, title, body) => `<div class="res res--${kind}"><span class="res__icon">${icon(ic, 20)}</span><div><b>${title}</b><p>${body}</p></div></div>`;
    if (r.status === "covered") {
      result.innerHTML = card("ok", "check", `Yes! We deliver to ${r.area ? `${esc(r.area)}, ` : ""}${r.lgu.name}.`, `${ZONES[r.lgu.zone].eta} Free delivery on ${DELIVERY.freeFrom}+ pieces.`);
      showLgu(r.lgu, r.area, true);
    } else if (r.status === "region") {
      result.innerHTML = card("ok", "check", "All of Metro Manila is covered.", "Type your city, barangay or a landmark to see delivery times.");
    } else if (r.status === "outside") {
      result.innerHTML = card("no", "x", `Sorry, ${esc(r.place)} is outside our area.`, "We only print and deliver within Metro Manila. That's how we keep it fast and personal. In town? Pick up at our Sampaloc studio.");
    } else {
      result.innerHTML = card("unknown", "search", `We couldn't find “${esc(r.query)}”.`, "Try your city or a nearby landmark, like Cubao, BGC or Alabang.");
    }
  }

  showLgu(lguById(STUDIO.lgu));
}
