// 04 Studio: a small Canva-style editor. Text, stickers and uploads sit on a real shirt mockup;
// layers can be dragged, scaled and rotated with snapping, reordered, undone, and sent with the order.
import { store } from "../store.js";
import { renderShirt, printArea, setShirtColor, UNITS_PER_INCH } from "./shirt.js";
import { renderLayer, renderLayers, layerTransform, inksUsed, layerLabel, FONTS } from "./art.js";
import { STICKERS, STICKER_KEYS } from "../data/stickers.js";
import { INKS, INK } from "../data/inks.js";
import { DESIGNS, designById } from "../data/designs.js";
import { BLANKS, COLORS, blankById, colorById } from "../data/shirts.js";
import { estimate, METHODS, peso } from "../lib/pricing.js";
import { $, $$, radioGroup, swatchHTML, toast } from "./ui.js";
import { icon } from "./icons.js";
import { clamp } from "../lib/random.js";

const KEY = "tinta.studio.v1";
export const FIT_OF = { gaan: "classic", sakto: "regular", bigat: "boxy" };
const PRESET = {
  display: { text: "TARA NA", scale: 0.9, spacing: 2 },
  serif: { text: "sakto lang", scale: 0.8, spacing: 0 },
  hand: { text: "Gawang Maynila", scale: 0.62, spacing: 0 },
  wide: { text: "MANILA", scale: 0.9, spacing: 4 },
  mono: { text: "EST. 2026 · MNL", scale: 0.9, spacing: 2 },
};
let n = 0;
const newId = () => `l${Date.now().toString(36)}${(n++).toString(36)}`;
const clone = (o) => JSON.parse(JSON.stringify(o));
const fresh = (layers) => clone(layers).map((l) => ({ ...l, id: newId() }));

export function designPrice(layers, s = store.get()) {
  const front = inksUsed(layers.front);
  const back = inksUsed(layers.back);
  const locations = [layers.front.length && "front", layers.back.length && "back"].filter(Boolean);
  return {
    inks: Math.max(front.count, back.count, 1),
    photo: front.photo || back.photo,
    locations: locations.length ? locations : ["front"],
    est: estimate({ blank: s.blank, method: s.method, qty: s.qty, locations: locations.length ? locations : ["front"], inks: Math.max(front.count, back.count, 1), dark: !!colorById(s.color).dark }),
  };
}

export function initStudio(motion) {
  const app = $("#app");
  const host = $("#canvas-host");
  const ctx = $("#ctx");
  const pill = $("#size-pill");
  const live = Object.assign(document.createElement("p"), { className: "sr-only" });
  live.setAttribute("aria-live", "polite");
  app.append(live);
  const say = (msg) => (live.textContent = msg);

  let doc = load();
  let side = "front";
  let selected = null;
  let fit = FIT_OF[store.get().blank];
  let svg, printG, selG, guideV, guideH;
  const past = [];
  const future = [];
  const bboxes = new Map();
  const uploads = [];

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved?.layers?.front && saved.layers.back) return saved;
    } catch {}
    return { name: "Maynila tee", layers: { front: fresh(designById("maynila").front), back: [] } };
  }
  let saveTimer;
  let warned = false;
  const save = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(doc));
      } catch {
        if (!warned) toast("Large images can't be kept between visits, but your design is still here.");
        warned = true;
      }
    }, 300);
  };

  /* ---------- history ---------- */
  const snapshot = () => {
    past.push(JSON.stringify(doc.layers));
    if (past.length > 80) past.shift();
    future.length = 0;
    syncHistory();
  };
  const restore = (from, to) => {
    if (!from.length) return;
    to.push(JSON.stringify(doc.layers));
    doc.layers = JSON.parse(from.pop());
    if (!layers().some((l) => l.id === selected)) selected = null;
    renderAll();
    save();
  };
  const undo = () => { restore(past, future); say("Undone"); };
  const redo = () => { restore(future, past); say("Redone"); };
  const syncHistory = () => {
    $('[data-cmd="undo"]', app).disabled = !past.length;
    $('[data-cmd="redo"]', app).disabled = !future.length;
  };

  const layers = () => doc.layers[side];
  const current = () => layers().find((l) => l.id === selected) || null;

  /* ---------- canvas ---------- */
  function buildCanvas() {
    const s = store.get();
    fit = FIT_OF[s.blank];
    const pa = printArea(fit, side);
    host.innerHTML = renderShirt({ color: s.color, fit, side, print: `<g id="studio-print" clip-path="url(#studio-print-clip)"></g>`, id: "studio-root", label: `Design canvas, ${side} of the shirt` });
    svg = host.querySelector("svg");
    svg.insertAdjacentHTML("afterbegin", `<defs><clipPath id="studio-print-clip" clipPathUnits="userSpaceOnUse"><rect x="${pa.x}" y="${pa.y}" width="${pa.w}" height="${pa.h}" rx="3"/></clipPath></defs>`);
    svg.insertAdjacentHTML(
      "beforeend",
      `<g pointer-events="none">
        <rect class="print-guide print-guide--under" x="${pa.x}" y="${pa.y}" width="${pa.w}" height="${pa.h}" rx="3"/>
        <rect class="print-guide" x="${pa.x}" y="${pa.y}" width="${pa.w}" height="${pa.h}" rx="3"/>
        <line class="guide" id="guide-v" x1="${pa.x + pa.w / 2}" x2="${pa.x + pa.w / 2}" y1="${pa.y - 12}" y2="${pa.y + pa.h + 12}" visibility="hidden"/>
        <line class="guide" id="guide-h" x1="${pa.x - 12}" x2="${pa.x + pa.w + 12}" y1="${pa.y + pa.h / 2}" y2="${pa.y + pa.h / 2}" visibility="hidden"/>
      </g><g id="sel"></g>`
    );
    printG = svg.querySelector("#studio-print");
    selG = svg.querySelector("#sel");
    guideV = svg.querySelector("#guide-v");
    guideH = svg.querySelector("#guide-h");
    $("#canvas-badge").textContent = `${side === "front" ? "Front" : "Back"} · 12 × 16 in print area`;
    drawLayers();
  }

  function drawLayers() {
    printG.innerHTML = layers().map((l) => renderLayer(l, "studio")).join("");
    bboxes.clear();
    $$(".layer", printG).forEach((g) => {
      let b;
      // Curved text carries an invisible full-circle path, so measure the glyphs, not the group.
      try { b = (g.querySelector(":scope > text") || g).getBBox(); } catch { b = { x: -40, y: -20, width: 80, height: 40 }; }
      bboxes.set(g.dataset.id, b);
      g.insertAdjacentHTML("afterbegin", `<rect class="hit" x="${b.x - 4}" y="${b.y - 4}" width="${b.width + 8}" height="${b.height + 8}"/>`);
    });
    drawSelection();
  }

  const zoom = () => svg.getBoundingClientRect().width / 600 || 1;
  const toCanvas = (l, [x, y]) => {
    const r = ((l.rotate || 0) * Math.PI) / 180;
    const s = l.scale || 1;
    return [l.x + x * s * Math.cos(r) - y * s * Math.sin(r), l.y + x * s * Math.sin(r) + y * s * Math.cos(r)];
  };
  const toSvg = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());

  function drawSelection() {
    const l = current();
    if (!l) {
      selG.innerHTML = "";
      ctx.hidden = true;
      return;
    }
    const b = bboxes.get(l.id) || { x: -40, y: -20, width: 80, height: 40 };
    const z = zoom();
    const pad = 4 / ((l.scale || 1) * z) + 2;
    const c = [[b.x - pad, b.y - pad], [b.x + b.width + pad, b.y - pad], [b.x + b.width + pad, b.y + b.height + pad], [b.x - pad, b.y + b.height + pad]].map((p) => toCanvas(l, p));
    const r = 6.5 / z;
    const bm = [(c[2][0] + c[3][0]) / 2, (c[2][1] + c[3][1]) / 2];
    const tm = [(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2];
    const len = Math.hypot(bm[0] - tm[0], bm[1] - tm[1]) || 1;
    const down = [(bm[0] - tm[0]) / len, (bm[1] - tm[1]) / len];
    const rot = [bm[0] + down[0] * (26 / z), bm[1] + down[1] * (26 / z)];
    const ir = 4.2 / z;
    selG.innerHTML = `
      <polygon class="sel-box" points="${c.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}"/>
      <line class="sel-stem" x1="${bm[0]}" y1="${bm[1]}" x2="${rot[0]}" y2="${rot[1]}"/>
      ${c.map((p, i) => `<circle class="sel-handle" data-handle="scale" data-corner="${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r.toFixed(2)}"/>`).join("")}
      <circle class="sel-rot" data-handle="rotate" cx="${rot[0]}" cy="${rot[1]}" r="${(r * 1.55).toFixed(2)}"/>
      <path class="sel-rot-icon" d="M${rot[0] + ir},${rot[1]} A${ir},${ir} 0 1 1 ${rot[0]},${rot[1] - ir} M${rot[0]},${rot[1] - ir} l${ir * 0.6},${-ir * 0.45} M${rot[0]},${rot[1] - ir} l${ir * 0.55},${ir * 0.5}"/>`;
    // Floating context toolbar above the selection (in canvas-wrap pixels).
    const wrap = $("#canvas-wrap").getBoundingClientRect();
    const sr = svg.getBoundingClientRect();
    const xs = c.map((p) => sr.left + p[0] * z - wrap.left);
    const ys = c.map((p) => sr.top + p[1] * z - wrap.top);
    ctx.hidden = false;
    ctx.style.left = `${clamp((Math.min(...xs) + Math.max(...xs)) / 2, 90, wrap.width - 90)}px`;
    ctx.style.top = `${Math.max(Math.min(...ys), 56)}px`;
    pill.style.left = `${(sr.left + rot[0] * z - wrap.left).toFixed(0)}px`;
    pill.style.top = `${(sr.top + rot[1] * z - wrap.top + 8).toFixed(0)}px`;
  }

  const applyTransform = (l) => printG.querySelector(`[data-id="${l.id}"]`)?.setAttribute("transform", layerTransform(l));
  const showSize = (l) => {
    const b = bboxes.get(l.id);
    if (!b) return;
    const s = l.scale || 1;
    pill.textContent = `${((b.width * s) / UNITS_PER_INCH).toFixed(1)} × ${((b.height * s) / UNITS_PER_INCH).toFixed(1)} in`;
    pill.hidden = false;
  };

  function select(id) {
    selected = id;
    drawSelection();
    syncPanels();
  }

  /* ---------- pointer: move, scale, rotate ---------- */
  host.addEventListener("touchstart", (e) => e.target.closest(".layer, [data-handle]") && e.preventDefault(), { passive: false });
  host.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    app.classList.add("has-interacted");
    const handle = e.target.closest("[data-handle]");
    const layerEl = e.target.closest(".layer");
    if (handle && current()) return gesture(handle.dataset.handle, e);
    if (layerEl) {
      select(layerEl.dataset.id);
      return gesture("move", e);
    }
    select(null);
  });

  function gesture(kind, e) {
    const l = current();
    if (!l) return;
    e.preventDefault();
    host.setPointerCapture(e.pointerId);
    const p0 = toSvg(e);
    const s0 = { x: l.x, y: l.y, scale: l.scale || 1, rotate: l.rotate || 0 };
    const d0 = Math.hypot(p0.x - l.x, p0.y - l.y) || 1;
    const a0 = Math.atan2(p0.y - l.y, p0.x - l.x);
    const pa = printArea(fit, side);
    const cx = pa.x + pa.w / 2;
    const cy = pa.y + pa.h / 2;
    let moved = false;
    const move = (ev) => {
      const p = toSvg(ev);
      if (!moved) {
        if (Math.hypot(p.x - p0.x, p.y - p0.y) < 1.2) return;
        moved = true;
        snapshot();
        host.classList.add("is-dragging");
      }
      if (kind === "move") {
        let nx = s0.x + p.x - p0.x;
        let ny = s0.y + p.y - p0.y;
        const sx = Math.abs(nx - cx) < 5;
        const sy = Math.abs(ny - cy) < 5;
        if (sx) nx = cx;
        if (sy) ny = cy;
        guideV.setAttribute("visibility", sx ? "visible" : "hidden");
        guideH.setAttribute("visibility", sy ? "visible" : "hidden");
        l.x = Math.round(nx * 10) / 10;
        l.y = Math.round(ny * 10) / 10;
      } else if (kind === "scale") {
        l.scale = Math.round(clamp((s0.scale * Math.hypot(p.x - l.x, p.y - l.y)) / d0, 0.12, 8) * 1000) / 1000;
        showSize(l);
      } else {
        let r = s0.rotate + ((Math.atan2(p.y - l.y, p.x - l.x) - a0) * 180) / Math.PI;
        r = ((((r + 180) % 360) + 360) % 360) - 180;
        for (const t of [-180, -135, -90, -45, 0, 45, 90, 135, 180]) if (Math.abs(r - t) < 4) r = t;
        l.rotate = Math.round(r * 10) / 10;
        pill.textContent = `${Math.round(l.rotate)}°`;
        pill.hidden = false;
      }
      applyTransform(l);
      drawSelection();
    };
    const up = () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      host.classList.remove("is-dragging");
      guideV.setAttribute("visibility", "hidden");
      guideH.setAttribute("visibility", "hidden");
      pill.hidden = true;
      if (moved) {
        save();
        syncPrice();
      }
    };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", up);
    host.addEventListener("pointercancel", up);
  }

  /* ---------- commands ---------- */
  const center = () => {
    const pa = printArea(fit, side);
    return [pa.x + pa.w / 2, pa.y + pa.h / 2];
  };
  const defaultInk = () => (colorById(store.get().color).dark ? INK.mango : INK.red);
  function add(layer, msg) {
    snapshot();
    layers().push(layer);
    drawLayers();
    select(layer.id);
    printG.querySelector(`[data-id="${layer.id}"]`)?.classList.add("is-new");
    save();
    syncPrice();
    say(msg);
  }
  const addText = (font) => {
    const [x, y] = center();
    const p = PRESET[font];
    const l = { id: newId(), type: "text", text: p.text, font, color: defaultInk(), x, y: y + (Math.random() - 0.5) * 40, scale: p.scale, rotate: 0, spacing: p.spacing, curve: 0 };
    add(l, `Added ${FONTS[font].name.toLowerCase()} text`);
    fitText(l);
    showPanel("text");
    setTimeout(() => $("#te-text").select(), 50);
  };
  const addSticker = (key, x, y) => {
    const [cx, cy] = center();
    add({ id: newId(), type: "sticker", key, x: x ?? cx + (Math.random() - 0.5) * 50, y: y ?? cy + (Math.random() - 0.5) * 50, scale: 0.7, rotate: Math.round((Math.random() - 0.5) * 16) }, `Added ${STICKERS[key].name} sticker`);
  };
  const addImage = (img) => {
    const [x, y] = center();
    const k = Math.min(130 / img.w, 130 / img.h);
    add({ id: newId(), type: "image", src: img.src, name: img.name, w: Math.round(img.w * k), h: Math.round(img.h * k), x, y, scale: 1, rotate: 0 }, `Added ${img.name}`);
  };
  const cmd = {
    undo, redo,
    delete() {
      const l = current();
      if (!l) return;
      snapshot();
      doc.layers[side] = layers().filter((x) => x.id !== l.id);
      selected = null;
      renderAll();
      save();
      say("Layer deleted");
    },
    duplicate() {
      const l = current();
      if (!l) return;
      add({ ...clone(l), id: newId(), x: l.x + 14, y: l.y + 14 }, "Layer duplicated");
    },
    forward: () => reorder(1),
    backward: () => reorder(-1),
  };
  function reorder(d, id = selected) {
    const arr = layers();
    const i = arr.findIndex((l) => l.id === id);
    const j = i + d;
    if (i < 0 || j < 0 || j >= arr.length) return;
    snapshot();
    [arr[i], arr[j]] = [arr[j], arr[i]];
    renderAll();
    save();
    say(d > 0 ? "Brought forward" : "Sent backward");
  }
  app.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cmd]");
    if (b && cmd[b.dataset.cmd]) cmd[b.dataset.cmd]();
  });

  let nudgeAt = 0;
  app.addEventListener("keydown", (e) => {
    const t = e.target;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (mod && (k === "z" || k === "y") && !typing) {
      e.preventDefault();
      return k === "y" || e.shiftKey ? redo() : undo();
    }
    if (typing) return;
    const l = current();
    if (!l) return;
    const step = e.shiftKey ? 10 : 1;
    const arrows = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] };
    if (k === "delete" || k === "backspace") {
      e.preventDefault();
      cmd.delete();
    } else if (mod && k === "d") {
      e.preventDefault();
      cmd.duplicate();
    } else if (k === "escape") {
      select(null);
    } else if (arrows[k] || ["+", "=", "-", "[", "]"].includes(k)) {
      e.preventDefault();
      if (performance.now() - nudgeAt > 700) snapshot();
      nudgeAt = performance.now();
      if (arrows[k]) {
        l.x += arrows[k][0];
        l.y += arrows[k][1];
      } else if (k === "+" || k === "=") l.scale = clamp((l.scale || 1) * 1.05, 0.12, 8);
      else if (k === "-") l.scale = clamp((l.scale || 1) / 1.05, 0.12, 8);
      else l.rotate = ((l.rotate || 0) + (k === "]" ? 5 : -5)) % 360;
      applyTransform(l);
      drawSelection();
      save();
    }
  });

  /* ---------- panels ---------- */
  const rail = $$(".app__rail [role=tab]", app);
  function showPanel(name) {
    rail.forEach((b) => {
      const on = b.dataset.panel === name;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      $(`#panel-${b.dataset.panel}`).hidden = !on;
    });
  }
  rail.forEach((b) => b.addEventListener("click", () => showPanel(b.dataset.panel)));
  $(".app__rail", app).addEventListener("keydown", (e) => {
    const i = rail.indexOf(document.activeElement);
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (i < 0 || !d) return;
    e.preventDefault();
    const next = rail[(i + d + rail.length) % rail.length];
    next.focus();
    showPanel(next.dataset.panel);
  });

  // Templates
  $("#tpl-grid").innerHTML = DESIGNS.map((d) => `<button type="button" class="tpl" data-tpl="${d.id}"><span class="tpl__shirt">${renderShirt({ color: d.color, fit: FIT_OF[d.blank], print: renderLayers(d.front, `tpl-${d.id}`), shadow: false, label: `${d.title} template` })}</span><b>${d.title}</b></button>`).join("");
  $("#tpl-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-tpl]");
    if (b) applyTemplate(designById(b.dataset.tpl));
  });
  function applyTemplate(d) {
    snapshot();
    doc.layers = { front: fresh(d.front), back: fresh(d.back) };
    doc.name = `${d.title} tee`;
    $("#studio-name").value = doc.name;
    selected = null;
    side = "front";
    syncSide();
    store.set({ blank: d.blank, color: d.color, method: d.method }, "studio");
    buildCanvas();
    renderAll();
    save();
    toast(`“${d.title}” loaded`, { action: "Undo", onAction: undo });
  }
  window.addEventListener("tt:remix", (e) => {
    const d = designById(e.detail.id);
    if (!d) return;
    applyTemplate(d);
    showPanel("text");
  });

  // Text
  $$("[data-add-text]", app).forEach((b) => b.addEventListener("click", () => addText(b.dataset.addText)));
  const te = { box: $("#text-edit"), hint: $("#text-hint"), text: $("#te-text"), font: $("#te-font"), color: $("#te-color"), curve: $("#te-curve"), spacing: $("#te-spacing") };
  te.font.innerHTML = Object.entries(FONTS).map(([k, f]) => `<button type="button" role="radio" aria-checked="false" tabindex="-1" data-value="${k}" style="font-family:${f.family.replace(/"/g, "'")};font-weight:${f.weight};font-stretch:${f.stretch || 100}%;${f.italic ? "font-style:italic;" : ""}">${f.name}</button>`).join("");
  te.color.innerHTML = INKS.map((i) => `<button type="button" role="radio" aria-checked="false" tabindex="-1" data-value="${i.hex}" style="--c:${i.hex}" aria-label="${i.name}" title="${i.name}"></button>`).join("");
  // Typing never pushes text past the print area: it shrinks to fit, like a print-safe auto-size.
  const fitText = (l) => {
    const b = bboxes.get(l.id);
    const max = printArea(fit, side).w - 8;
    if (!b || b.width * l.scale <= max) return;
    l.scale = Math.max(0.12, Math.round((max / b.width) * 1000) / 1000);
    applyTransform(l);
    drawSelection();
  };
  const editText = (patch, fitAfter = false) => {
    const l = current();
    if (!l || l.type !== "text") return;
    Object.assign(l, patch);
    drawLayers();
    if (fitAfter) fitText(l);
    save();
    syncPrice();
  };
  const fontGroup = radioGroup(te.font, (v) => { snapshot(); editText({ font: v }, true); });
  const colorGroup = radioGroup(te.color, (v) => { snapshot(); editText({ color: v }); });
  let typingSnap = false;
  te.text.addEventListener("focus", () => (typingSnap = false));
  te.text.addEventListener("input", () => {
    if (!typingSnap) { snapshot(); typingSnap = true; }
    editText({ text: te.text.value }, true);
  });
  for (const key of ["curve", "spacing"]) {
    let snap = false;
    te[key].addEventListener("input", () => {
      if (!snap) { snapshot(); snap = true; }
      $(`#te-${key}-out`).textContent = te[key].value;
      editText({ [key]: +te[key].value }, key === "spacing");
    });
    te[key].addEventListener("change", () => (snap = false));
  }
  function syncTextPanel() {
    const l = current();
    const isText = l?.type === "text";
    te.box.hidden = !isText;
    te.hint.hidden = isText;
    if (!isText) return;
    if (document.activeElement !== te.text) te.text.value = l.text;
    fontGroup.set(l.font);
    colorGroup.set(l.color);
    te.curve.value = l.curve || 0;
    te.spacing.value = l.spacing || 0;
    $("#te-curve-out").textContent = te.curve.value;
    $("#te-spacing-out").textContent = te.spacing.value;
  }
  host.addEventListener("dblclick", (e) => {
    const g = e.target.closest(".layer");
    if (g && current()?.type === "text") {
      showPanel("text");
      te.text.focus();
      te.text.select();
    }
  });

  // Stickers (click to add, or drag onto the shirt)
  const grid = $("#sticker-grid");
  grid.innerHTML = STICKER_KEYS.map((k) => `<button type="button" class="sticker-btn" data-key="${k}" aria-label="Add ${STICKERS[k].name} sticker" title="${STICKERS[k].name}"><svg viewBox="-64 -64 128 128">${STICKERS[k].svg}</svg></button>`).join("");
  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".sticker-btn");
    if (b && e.detail === 0) addSticker(b.dataset.key);
  });
  grid.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".sticker-btn");
    if (!b || (e.pointerType === "mouse" && e.button !== 0)) return;
    const key = b.dataset.key;
    const start = [e.clientX, e.clientY];
    let ghost = null;
    b.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) > 6) {
        ghost = Object.assign(document.createElement("div"), { className: "drag-ghost", innerHTML: `<svg viewBox="-64 -64 128 128">${STICKERS[key].svg}</svg>` });
        document.body.append(ghost);
      }
      if (ghost) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
      }
    };
    const done = (ev, cancelled) => {
      b.removeEventListener("pointermove", move);
      b.removeEventListener("pointerup", up);
      b.removeEventListener("pointercancel", cancel);
      if (cancelled) return ghost?.remove();
      if (!ghost) return addSticker(key);
      ghost.remove();
      const r = svg.getBoundingClientRect();
      if (ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) {
        const p = toSvg(ev);
        addSticker(key, p.x, p.y);
      }
    };
    const up = (ev) => done(ev, false);
    const cancel = (ev) => done(ev, true);
    b.addEventListener("pointermove", move);
    b.addEventListener("pointerup", up);
    b.addEventListener("pointercancel", cancel);
  });

  // Uploads
  const input = $("#upload-input");
  const drop = $("#dropzone");
  const readFile = (file) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|svg\+xml)$/.test(file.type)) return toast("That file type isn't supported. Try PNG, JPG, SVG or WebP.");
    if (file.size > 8 * 1024 * 1024) return toast("That image is over 8 MB. Try a smaller file.");
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const entry = { src: reader.result, name: file.name.slice(0, 40), w: img.naturalWidth || 300, h: img.naturalHeight || 300 };
        uploads.unshift(entry);
        renderUploads();
        addImage(entry);
      };
      img.onerror = () => toast("We couldn't read that image.");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };
  input.addEventListener("change", () => {
    readFile(input.files[0]);
    input.value = "";
  });
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("is-over")));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    readFile(e.dataTransfer.files[0]);
  });
  const renderUploads = () => {
    const seen = new Set();
    const all = [...uploads, ...doc.layers.front, ...doc.layers.back].filter((u) => u.src && !seen.has(u.src) && seen.add(u.src));
    $("#upload-grid").innerHTML = all.map((u, i) => `<button type="button" data-up="${i}" aria-label="Add ${u.name || "image"} again"><img src="${u.src}" alt=""></button>`).join("");
    $("#upload-grid").onclick = (e) => {
      const b = e.target.closest("[data-up]");
      if (b) addImage(all[+b.dataset.up]);
    };
  };

  // Shirt
  const spBlank = $("#sp-blank");
  spBlank.innerHTML = BLANKS.map((b) => `<button type="button" role="radio" aria-checked="false" tabindex="-1" data-value="${b.id}"><b>${b.name} ${b.gsm}</b><small>${b.fitLabel} · ${peso(b.price)}</small></button>`).join("");
  const blankGroup = radioGroup(spBlank, (v) => store.set({ blank: v }, "studio"));
  const spColor = $("#sp-color");
  spColor.innerHTML = COLORS.map((c) => swatchHTML(c, false)).join("");
  const shirtColorGroup = radioGroup(spColor, (v) => store.set({ color: v }, "studio"));
  const spMethod = $("#sp-method");
  spMethod.innerHTML = Object.values(METHODS).map((m) => `<button type="button" role="radio" aria-checked="false" tabindex="-1" data-value="${m.id}"><b>${m.name}</b><small>from ${m.min} pc${m.min > 1 ? "s" : ""} · ${m.days[0]}–${m.days[1]} days</small></button>`).join("");
  const methodGroup = radioGroup(spMethod, (v) => store.set({ method: v }, "studio"));
  const qtyInput = $("#sp-qty input");
  $("#sp-qty").addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (b) store.set({ qty: clamp((+qtyInput.value || 1) + +b.dataset.step, 1, 5000) }, "studio");
  });
  qtyInput.addEventListener("change", () => store.set({ qty: clamp(Math.round(+qtyInput.value) || 1, 1, 5000) }, "studio"));

  // Layers
  const list = $("#layer-list");
  function renderLayerList() {
    const arr = layers();
    if (!arr.length) {
      list.innerHTML = `<li class="layer-empty">Nothing on the ${side} yet. Add text, a sticker or your logo.</li>`;
      return;
    }
    const typeIcon = { text: "type", sticker: "sticker", image: "image" };
    list.innerHTML = [...arr].reverse().map((l) => `
      <li class="layer-row${l.id === selected ? " is-selected" : ""}">
        <button type="button" class="layer-row__pick" data-pick="${l.id}" aria-pressed="${l.id === selected}">${icon(typeIcon[l.type], 16)}<span></span></button>
        <button type="button" class="icon-btn" data-up="${l.id}" aria-label="Bring forward">${icon("chevron-up", 16)}</button>
        <button type="button" class="icon-btn" data-down="${l.id}" aria-label="Send backward">${icon("chevron-down", 16)}</button>
        <button type="button" class="icon-btn" data-del="${l.id}" aria-label="Delete">${icon("trash-2", 16)}</button>
      </li>`).join("");
    $$(".layer-row__pick span", list).forEach((s, i) => (s.textContent = layerLabel([...arr].reverse()[i])));
  }
  list.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.pick) select(t.dataset.pick);
    else if (t.dataset.up) reorder(1, t.dataset.up);
    else if (t.dataset.down) reorder(-1, t.dataset.down);
    else if (t.dataset.del) {
      selected = t.dataset.del;
      cmd.delete();
    }
  });

  /* ---------- top bar ---------- */
  const nameInput = $("#studio-name");
  nameInput.value = doc.name;
  nameInput.addEventListener("input", () => {
    doc.name = nameInput.value.trim() || "Untitled shirt";
    save();
  });
  const sideBtns = $$("#side-toggle button");
  const syncSide = () => sideBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.side === side));
  sideBtns.forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.side === side) return;
    side = b.dataset.side;
    selected = null;
    syncSide();
    buildCanvas();
    syncPanels();
  }));

  function syncPrice() {
    const s = store.get();
    const p = designPrice(doc.layers, s);
    $("#studio-price").innerHTML = `<b>${peso(p.est.perShirt)}</b>per shirt · ${p.est.qty} pcs`;
    store.set({ locations: p.locations, inks: p.inks }, "studio");
    const notes = [];
    if (s.method === "screen" && p.photo) notes.push("Photos and uploaded images print best with DTF or DTG.");
    if (s.method === "screen") notes.push(`Screen print: ${p.inks} ink colour${p.inks > 1 ? "s" : ""} in this design, so ${p.inks} screen${p.inks > 1 ? "s" : ""} per side.`);
    if (s.method === "screen" && s.qty < 24) notes.push("Screen printing starts at 24 pieces.");
    if (s.method === "dtg" && colorById(s.color).dark) notes.push("DTG on dark shirts needs a white base layer (+₱60).");
    $("#sp-note").textContent = notes.join(" ");
  }

  $("#studio-send").addEventListener("click", () => {
    const s = store.get();
    const p = designPrice(doc.layers, s);
    window.dispatchEvent(new CustomEvent("tt:design", { detail: { name: doc.name, layers: clone(doc.layers), blank: s.blank, color: s.color, method: s.method, qty: s.qty, inks: p.inks, perShirt: p.est.perShirt } }));
    motion.scrollTo("#order");
  });

  function syncPanels() {
    syncTextPanel();
    renderLayerList();
  }
  function renderAll() {
    drawLayers();
    syncPanels();
    syncPrice();
    syncHistory();
  }

  store.on((s, changed, source) => {
    if ("blank" in changed && FIT_OF[s.blank] !== fit) {
      buildCanvas();
    } else if ("color" in changed && svg) setShirtColor(svg, s.color);
    if ("blank" in changed) blankGroup.set(s.blank);
    if ("color" in changed) shirtColorGroup.set(s.color);
    if ("method" in changed) methodGroup.set(s.method);
    if ("qty" in changed) qtyInput.value = s.qty;
    if (source !== "studio" || "blank" in changed || "color" in changed || "method" in changed || "qty" in changed) syncPrice();
  });

  const s0 = store.get();
  blankGroup.set(s0.blank);
  shirtColorGroup.set(s0.color);
  methodGroup.set(s0.method);
  qtyInput.value = s0.qty;
  buildCanvas();
  renderAll();
  renderUploads();
  // Text boxes are measured with real glyphs once the web fonts arrive.
  document.fonts?.ready.then(() => drawLayers());
  window.addEventListener("resize", () => drawSelection());
}
