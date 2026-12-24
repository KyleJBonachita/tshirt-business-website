// 01 Tela: blank tabs, colour swatches, a hotspot tour of the construction details,
// a draggable loupe that magnifies the real vector knit, the GSM gauge, size chart and light test.
import { BLANKS, COLORS, SIZE_CHART, blankById, colorById } from "../data/shirts.js";
import { INK } from "../data/inks.js";
import { renderShirt, setShirtColor, geometry } from "./shirt.js";
import { store } from "../store.js";
import { $, $$, radioGroup, swatchHTML } from "./ui.js";
import { gsap, reduced } from "./motion.js";
import { icon } from "./icons.js";
import { peso } from "../lib/pricing.js";
import { clamp } from "../lib/random.js";

const SPOTS = ["collar", "shoulder", "hem", "cotton", "side", "label"];
const MAG = 3.2;
const CHEST_LOGO = `<g transform="translate(374 196)">
  <circle r="17" fill="${INK.red}"/><circle r="13.5" fill="none" stroke="${INK.mango}" stroke-width="1.4"/>
  <text y="4.6" text-anchor="middle" font-family="'Fraunces Variable', Georgia, serif" font-style="italic" font-weight="800" font-size="12.5" fill="${INK.puti}">T&amp;T</text>
</g>`;

export function initTela() {
  const viewer = $("#tela-viewer");
  const shirtHost = $("#tela-shirt");
  const spotsHost = $("#tela-hotspots");
  const loupe = $("#tela-loupe");
  const lens = $("#tela-lens");
  const card = $("#blank-card");
  const tabs = $$("#blank-tabs [role=tab]");
  const tabInk = $("#blank-tabs .tabs__ink");
  const features = $$("#tela-features li");
  const bubble = Object.assign(document.createElement("div"), { className: "hotspot-bubble" });
  bubble.setAttribute("aria-hidden", "true");
  viewer.append(bubble);

  let fit = null;
  let gaugeAngle = -90;
  let activeSpot = null;
  let touched = false;
  let visible = false;
  const pos = { x: 0, y: 0, set: false };

  /* ---------- colour + blank pickers ---------- */
  const sw = $("#tela-swatches");
  sw.innerHTML = COLORS.map((c) => swatchHTML(c, c.id === store.get().color)).join("");
  const swatches = radioGroup(sw, (id) => store.set({ color: id }, "tela"));

  tabs.forEach((t) => t.addEventListener("click", () => store.set({ blank: t.dataset.blank }, "tela")));
  $("#blank-tabs").addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (i < 0 || !d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    next.focus();
    store.set({ blank: next.dataset.blank }, "tela");
  });

  /* ---------- hotspots ---------- */
  const info = Object.fromEntries(features.map((li) => [li.dataset.spot, { title: li.querySelector("h3").textContent, text: li.querySelector("p").textContent, n: li.querySelector(".features__n").textContent }]));
  spotsHost.innerHTML = SPOTS.map((k) => `<button type="button" class="hotspot" data-spot="${k}" aria-label="${info[k].n}. ${info[k].title}: ${info[k].text}">${info[k].n}</button>`).join("");
  const spotBtns = $$(".hotspot", spotsHost);

  function placeSpots() {
    const a = geometry(fit).anchors;
    spotBtns.forEach((b) => {
      const [x, y] = a[b.dataset.spot];
      b.style.left = `${x / 6}%`;
      b.style.top = `${y / 6}%`;
    });
    if (activeSpot) requestAnimationFrame(() => showSpot(activeSpot));
  }

  function showSpot(k) {
    activeSpot = k;
    spotBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.spot === k));
    features.forEach((li) => li.classList.toggle("is-active", li.dataset.spot === k));
    if (!k) return bubble.classList.remove("is-on");
    const btn = spotBtns.find((b) => b.dataset.spot === k);
    bubble.innerHTML = `<b>${info[k].title}</b>${info[k].text}`;
    const vr = viewer.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    const cx = br.left - vr.left + br.width / 2;
    const cy = br.top - vr.top + br.height / 2;
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const left = cx + 24 + bw > vr.width - 12 ? cx - 24 - bw : cx + 24;
    bubble.style.left = `${clamp(left, 12, vr.width - bw - 12)}px`;
    bubble.style.top = `${clamp(cy - bh / 2, 12, vr.height - bh - 12)}px`;
    bubble.classList.add("is-on");
  }

  const takeOver = (k) => {
    touched = true;
    showSpot(k);
  };
  spotBtns.forEach((b) => ["click", "mouseenter", "focus"].forEach((ev) => b.addEventListener(ev, () => takeOver(b.dataset.spot))));
  features.forEach((li) => li.addEventListener("mouseenter", () => takeOver(li.dataset.spot)));
  viewer.addEventListener("mouseleave", () => touched && showSpot(null));

  // A slow guided tour while the section is on screen, until someone takes over.
  let tour = 0;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 }).observe(viewer);
  if (!reduced) {
    setInterval(() => {
      if (!visible || touched) return;
      showSpot(SPOTS[tour % SPOTS.length]);
      tour++;
    }, 3200);
  }

  /* ---------- loupe ---------- */
  lens.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect x="-3000" y="-3000" width="7000" height="7000" fill="#ebe2d2"/>
    <use href="#tela-root"/>
    <rect class="lens-knit" width="600" height="600" fill="url(#knit)" opacity=".5" clip-path="url(#clip-regular)"/>
  </svg>`;
  const lensSvg = lens.querySelector("svg");
  const lensKnit = lens.querySelector(".lens-knit");

  function updateLens() {
    if (!pos.set) {
      pos.x = viewer.clientWidth * 0.64;
      pos.y = viewer.clientHeight * 0.58;
      pos.set = true;
    }
    loupe.style.left = `${pos.x}px`;
    loupe.style.top = `${pos.y}px`;
    const svg = shirtHost.querySelector("svg");
    if (!svg) return;
    const sr = svg.getBoundingClientRect();
    const vr = viewer.getBoundingClientRect();
    if (!sr.width) return;
    const s = sr.width / 600;
    const cx = (vr.left + pos.x - sr.left) / s;
    const cy = (vr.top + pos.y - sr.top) / s;
    const w = loupe.clientWidth / s / MAG;
    lensSvg.setAttribute("viewBox", `${(cx - w / 2).toFixed(2)} ${(cy - w / 2).toFixed(2)} ${w.toFixed(2)} ${w.toFixed(2)}`);
  }
  function moveTo(x, y) {
    const r = loupe.clientWidth * 0.2;
    pos.x = clamp(x, r, viewer.clientWidth - r);
    pos.y = clamp(y, r, viewer.clientHeight - r);
    updateLens();
  }

  let drag = null;
  loupe.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    loupe.setPointerCapture(e.pointerId);
    drag = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    viewer.classList.add("has-dragged");
    gsap.killTweensOf(pos);
  });
  loupe.addEventListener("pointermove", (e) => drag && moveTo(e.clientX - drag.dx, e.clientY - drag.dy));
  const endDrag = () => (drag = null);
  loupe.addEventListener("pointerup", endDrag);
  loupe.addEventListener("pointercancel", endDrag);
  loupe.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 32 : 10;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d) return;
    e.preventDefault();
    viewer.classList.add("has-dragged");
    moveTo(pos.x + d[0], pos.y + d[1]);
  });
  viewer.addEventListener("click", (e) => {
    if (e.target.closest(".hotspot, .loupe")) return;
    const vr = viewer.getBoundingClientRect();
    const x = e.clientX - vr.left;
    const y = e.clientY - vr.top;
    viewer.classList.add("has-dragged");
    if (reduced) return moveTo(x, y);
    gsap.to(pos, { x, y, duration: 0.7, ease: "power3.out", onUpdate: () => moveTo(pos.x, pos.y) });
  });
  window.addEventListener("resize", () => moveTo(pos.x, pos.y));

  /* ---------- shirt + blank card ---------- */
  function renderShirtFor(s) {
    const b = blankById(s.blank);
    if (b.fit === fit) return setShirtColor(shirtHost.querySelector("svg"), s.color);
    fit = b.fit;
    shirtHost.innerHTML = renderShirt({ color: s.color, fit, print: CHEST_LOGO, id: "tela-root", label: `${colorById(s.color).name} ${b.name} ${b.gsm} T-shirt` });
    if (!reduced) {
      shirtHost.classList.remove("is-swapping");
      void shirtHost.offsetWidth;
      shirtHost.classList.add("is-swapping");
    }
    lensKnit.setAttribute("clip-path", `url(#clip-${fit})`);
    placeSpots();
    requestAnimationFrame(updateLens);
  }

  function gauge(pct, prevAngle) {
    const ticks = Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI + (i / 8) * Math.PI;
      const p = (r) => `${(60 + Math.cos(a) * r).toFixed(1)},${(64 + Math.sin(a) * r).toFixed(1)}`;
      return `<path d="M${p(33)} L${p(38)}" stroke="#1a1814" stroke-width="1.6"/>`;
    }).join("");
    const prevPct = (prevAngle + 90) / 180;
    return `<svg viewBox="0 0 120 92">
      <path class="gauge__track" d="M14,64 A46,46 0 0 1 106,64"/>
      <path class="gauge__fill" d="M14,64 A46,46 0 0 1 106,64" pathLength="100" stroke-dasharray="100" style="stroke-dashoffset:${(100 - prevPct * 100).toFixed(1)}"/>
      ${ticks}
      <g class="gauge__needle" style="--a:${prevAngle}deg"><path d="M60,64 L60,25" stroke="#1a1814" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="64" r="6.5" fill="#1a1814"/><circle cx="60" cy="64" r="2.4" fill="#ffc234"/></g>
      <text x="60" y="87" text-anchor="middle" class="gauge__unit">GRAMS / M²</text>
    </svg>`;
  }

  function renderCard(s) {
    const b = blankById(s.blank);
    const pct = (b.gsm - 150) / 140;
    const angle = -90 + pct * 180;
    const prev = gaugeAngle;
    gaugeAngle = angle;
    card.setAttribute("aria-labelledby", `tab-${b.id}`);
    card.innerHTML = `
      <div class="blank-card__head">
        <div><h3 class="blank-card__name">${b.name} ${b.gsm}</h3><span class="blank-card__meaning">${b.meaning}</span></div>
        <div class="gauge" aria-hidden="true">${gauge(pct, prev)}</div>
      </div>
      <p class="blank-card__tagline">${b.tagline}</p>
      <dl class="specs">
        <div><dt>Weight</dt><dd>${b.gsm} GSM</dd></div>
        <div><dt>Fit</dt><dd>${b.fitLabel}</dd></div>
        <div><dt>Fabric</dt><dd>${b.yarn}</dd></div>
        <div><dt>Sizes</dt><dd>${b.sizes}</dd></div>
        <div><dt>Feel</dt><dd>${b.feel}</dd></div>
        <div><dt>Best for</dt><dd>${b.best}</dd></div>
      </dl>
      <div class="blank-card__foot">
        <p class="price-tag"><small>Blank from</small>${peso(b.price)}</p>
        <div class="blank-card__actions">
          <button type="button" class="btn btn--paper btn--sm" data-open-size>${icon("ruler", 18)} Size chart</button>
          <a class="btn btn--ink btn--sm" href="#studio">Design on ${b.name} ${icon("arrow-right", 18)}</a>
        </div>
      </div>`;
    if (!reduced) {
      card.classList.remove("is-changing");
      void card.offsetWidth;
      card.classList.add("is-changing");
    }
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        card.querySelector(".gauge__needle").style.setProperty("--a", `${angle}deg`);
        card.querySelector(".gauge__fill").style.strokeDashoffset = (100 - pct * 100).toFixed(1);
      })
    );
  }

  /* ---------- size chart ---------- */
  const modal = $("#size-modal");
  const sizeTabs = $("#size-tabs");
  sizeTabs.innerHTML = BLANKS.map((b) => `<button type="button" role="tab" data-blank="${b.id}" aria-selected="false"><b>${b.name}</b><small>${b.gsm} GSM</small></button>`).join("") + `<span class="tabs__ink" aria-hidden="true"></span>`;
  const sizeTable = (id) => {
    $$("[role=tab]", sizeTabs).forEach((t, i) => {
      const on = t.dataset.blank === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) $(".tabs__ink", sizeTabs).style.setProperty("--i", i);
    });
    $("#size-table").innerHTML = `<table><caption class="sr-only">${blankById(id).name} measurements in inches</caption><thead><tr><th scope="col">Size</th><th scope="col">Chest</th><th scope="col">Length</th></tr></thead><tbody>${SIZE_CHART[id].map(([sz, c, l]) => `<tr><td>${sz}</td><td>${c}″</td><td>${l}″</td></tr>`).join("")}</tbody></table>`;
  };
  sizeTabs.addEventListener("click", (e) => {
    const t = e.target.closest("[role=tab]");
    if (t) sizeTable(t.dataset.blank);
  });
  card.addEventListener("click", (e) => {
    if (!e.target.closest("[data-open-size]")) return;
    sizeTable(store.get().blank);
    modal.showModal();
  });
  modal.addEventListener("click", (e) => e.target === modal && modal.close());

  /* ---------- light test ---------- */
  const lt = $("#lighttest");
  const ltBtn = $("#light-btn");
  ltBtn.addEventListener("click", () => {
    const on = !lt.classList.contains("is-on");
    lt.classList.toggle("is-on", on);
    ltBtn.setAttribute("aria-pressed", on);
    ltBtn.lastChild.textContent = on ? " Turn off the light" : " Turn on the light";
  });

  /* ---------- store sync ---------- */
  const sync = (s, changed = { blank: 1, color: 1 }) => {
    if ("blank" in changed) {
      tabs.forEach((t, i) => {
        const on = t.dataset.blank === s.blank;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        if (on) tabInk.style.setProperty("--i", i);
      });
      renderCard(s);
    }
    if ("blank" in changed || "color" in changed) renderShirtFor(s);
    if ("color" in changed) {
      swatches.set(s.color);
      const c = colorById(s.color);
      $("#tela-color-name").textContent = c.name;
      $("#tela-color-en").textContent = c.en;
    }
    $("#tela-tag").textContent = `${blankById(s.blank).name} ${blankById(s.blank).gsm} · ${colorById(s.color).name}`.toUpperCase();
  };
  sync(store.get());
  store.on(sync);
}
