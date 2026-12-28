// BAID Print preview: a small canvas mockup. Shirt (under) -> your design, clipped to the print area -> shading (over).
import { PHRASES } from "../data/print.js";
import { toast } from "./ui.js";

const BASE = import.meta.env.BASE_URL;
const SIZE = 720;
const K = SIZE / 628; // the blank images were rendered from a -14 -8 628 628 viewBox
const AREA = { front: { x: (209 + 14) * K, y: (158 + 8) * K, w: 182 * K, h: 242 * K }, back: { x: (209 + 14) * K, y: (124 + 8) * K, w: 182 * K, h: 242 * K } };
const SHADES = [
  { id: "gabii", name: "Gabii (night)", hex: "#18191c", dark: true },
  { id: "puti", name: "Puti (white)", hex: "#f4f3ef" },
  { id: "gabon", name: "Gabon (fog)", hex: "#b4b5b2" },
  { id: "lawod", name: "Lawod (deep sea)", hex: "#1d2945", dark: true },
  { id: "balas", name: "Balas (sand)", hex: "#e3d6bb" },
];
const INKS = [
  ["#ffffff", "White"], ["#111111", "Black"], ["#ffd23f", "Sun yellow"], ["#e6007e", "Magenta"],
  ["#0fb3e4", "Cyan"], ["#ff6b2c", "Sunset orange"], ["#33e1b0", "Lagoon green"],
];
const FONT = { display: ["800", "'Unbounded Variable'"], sans: ["800", "-apple-system, 'Segoe UI', Roboto, Arial, sans-serif"], mono: ["700", "ui-monospace, Consolas, monospace"] };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function initTool() {
  const canvas = document.getElementById("tool-canvas");
  const g = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);
  const textInput = $("tool-text");
  const fontSelect = $("tool-font");
  const size = $("tool-size");
  const state = { shade: "gabii", side: "front", ink: "#ffffff", inkPicked: false, items: { front: [], back: [] }, active: null };
  const cache = new Map();
  let imgs = null;
  let drag = null;
  let started = false;

  const load = (url) => {
    if (!cache.has(url)) cache.set(url, new Promise((res, rej) => Object.assign(new Image(), { onload() { res(this); }, onerror: rej, src: url })));
    return cache.get(url);
  };
  const layer = (kind) => `${BASE}img/blanks/${state.shade}-${state.side}-${kind}.webp`;
  async function ensure() {
    const want = `${state.shade}-${state.side}`;
    const [under, over] = await Promise.all([load(layer("under")), load(layer("over"))]);
    if (want === `${state.shade}-${state.side}`) {
      imgs = { under, over };
      render();
    }
  }

  const items = () => state.items[state.side];
  const textItem = () => items().find((i) => i.type === "text");

  function drawItem(it, a) {
    const k = it.size / 100;
    if (it.type === "text") {
      const [w, fam] = FONT[it.font];
      g.font = `${w} 100px ${fam}`;
      const base = Math.min(72, ((a.w * 0.86) / Math.max(1, g.measureText(it.text).width)) * 100);
      const fs = base * k;
      g.font = `${w} ${fs}px ${fam}`;
      g.fillStyle = it.color;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(it.text, it.x, it.y);
      const tw = g.measureText(it.text).width;
      it.box = { x: it.x - tw / 2, y: it.y - fs * 0.6, w: tw, h: fs * 1.2 };
    } else {
      const bw = a.w * 0.7 * k;
      const bh = bw * (it.img.naturalHeight / it.img.naturalWidth || 1);
      g.drawImage(it.img, it.x - bw / 2, it.y - bh / 2, bw, bh);
      it.box = { x: it.x - bw / 2, y: it.y - bh / 2, w: bw, h: bh };
    }
  }

  function render(forExport = false) {
    if (!imgs) return;
    const a = AREA[state.side];
    g.clearRect(0, 0, SIZE, SIZE);
    g.drawImage(imgs.under, 0, 0, SIZE, SIZE);
    g.save();
    g.beginPath();
    g.rect(a.x, a.y, a.w, a.h);
    g.clip();
    items().forEach((it) => drawItem(it, a));
    g.restore();
    g.drawImage(imgs.over, 0, 0, SIZE, SIZE);
    if (!forExport && (drag || !items().length)) {
      g.save();
      g.setLineDash([7, 6]);
      g.lineWidth = 1.5;
      g.strokeStyle = SHADES.find((s) => s.id === state.shade).dark ? "rgba(255,255,255,.55)" : "rgba(0,0,0,.4)";
      g.strokeRect(a.x, a.y, a.w, a.h);
      g.restore();
    }
  }

  /* ---------- controls ---------- */
  const radios = (host, list, current, onPick) => {
    host.innerHTML = list.map(([value, label, color]) => `<button class="swatch" type="button" role="radio" aria-checked="${value === current}" tabindex="${value === current ? 0 : -1}" data-value="${value}" style="--s:${color}" aria-label="${label}" title="${label}"></button>`).join("");
    host.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      host.querySelectorAll("button").forEach((x) => {
        x.setAttribute("aria-checked", x === b);
        x.tabIndex = x === b ? 0 : -1;
      });
      onPick(b.dataset.value);
    });
    host.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      const all = [...host.querySelectorAll("button")];
      const i = all.indexOf(document.activeElement);
      const next = all[(i + (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) + all.length) % all.length];
      next.focus();
      next.click();
    });
    return (value) => host.querySelectorAll("button").forEach((x) => {
      x.setAttribute("aria-checked", x.dataset.value === value);
      x.tabIndex = x.dataset.value === value ? 0 : -1;
    });
  };

  radios($("tool-shades"), SHADES.map((s) => [s.id, s.name, s.hex]), state.shade, (id) => {
    state.shade = id;
    if (!state.inkPicked) {
      state.ink = SHADES.find((s) => s.id === id).dark ? "#ffffff" : "#111111";
      setInk(state.ink);
      Object.values(state.items).flat().forEach((it) => it.type === "text" && (it.color = state.ink));
    }
    ensure();
  });
  const setInk = radios($("tool-inks"), INKS.map(([hex, name]) => [hex, name, hex]), state.ink, (hex) => {
    state.ink = hex;
    state.inkPicked = true;
    const t = textItem();
    if (t) t.color = hex;
    render();
  });

  function setText(value) {
    const a = AREA[state.side];
    let t = textItem();
    if (!value.trim()) {
      state.items[state.side] = items().filter((i) => i !== t);
      state.active = null;
    } else if (t) {
      t.text = value;
    } else {
      t = { type: "text", text: value, font: fontSelect.value, color: state.ink, size: +size.value, x: a.x + a.w / 2, y: a.y + a.h * 0.3 };
      items().push(t);
    }
    state.active = textItem() || null;
    render();
  }
  textInput.addEventListener("input", () => setText(textInput.value));
  fontSelect.addEventListener("change", () => {
    const t = textItem();
    if (t) t.font = fontSelect.value;
    render();
  });
  size.addEventListener("input", () => {
    if (state.active) state.active.size = +size.value;
    render();
  });

  $("tool-phrases").innerHTML = `<div class="phrase phrase--head" aria-hidden="true"><span>Bisaya</span><span>Tagalog</span></div>` + PHRASES.map((p, i) => `<div class="phrase" title="${p.en}">
      <button type="button" data-phrase="${i}" data-lang="bisaya" aria-label="${p.bisaya} (Bisaya: ${p.en})">${p.bisaya}</button>
      <button type="button" data-phrase="${i}" data-lang="tagalog" aria-label="${p.tagalog} (Tagalog: ${p.en})">${p.tagalog}</button>
    </div>`).join("");
  $("tool-phrases").addEventListener("click", (e) => {
    const b = e.target.closest("[data-phrase]");
    if (!b) return;
    textInput.value = PHRASES[b.dataset.phrase][b.dataset.lang];
    setText(textInput.value);
  });

  $("tool-file").addEventListener("change", (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) return toast("That file is over 8 MB. Try a smaller one.");
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const a = AREA[state.side];
      state.items[state.side] = items().filter((i) => i.type !== "image");
      const it = { type: "image", img, size: 100, x: a.x + a.w / 2, y: a.y + a.h * 0.58 };
      items().unshift(it);
      state.active = it;
      size.value = 100;
      render();
    };
    img.onerror = () => toast("We couldn't read that image.");
    img.src = url;
  });

  document.querySelectorAll(".tool__sides button").forEach((b) =>
    b.addEventListener("click", () => {
      state.side = b.dataset.side;
      document.querySelectorAll(".tool__sides button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      textInput.value = textItem()?.text || "";
      state.active = textItem() || items()[0] || null;
      ensure();
    })
  );

  $("tool-clear").addEventListener("click", () => {
    state.items[state.side] = [];
    state.active = null;
    textInput.value = "";
    render();
  });
  $("tool-download").addEventListener("click", () => {
    render(true);
    canvas.toBlob((blob) => {
      const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `baid-print-mockup-${state.side}.png` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      render();
      toast("Mockup saved. Send it with your order.");
    }, "image/png");
  });

  /* ---------- drag to move (pointer + keyboard) ---------- */
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };
  const hit = (p) => [...items()].reverse().find((it) => it.box && p.x >= it.box.x - 8 && p.x <= it.box.x + it.box.w + 8 && p.y >= it.box.y - 8 && p.y <= it.box.y + it.box.h + 8);
  canvas.tabIndex = 0;
  canvas.addEventListener("pointerdown", (e) => {
    const p = point(e);
    const it = hit(p);
    if (!it) return;
    e.preventDefault();
    state.active = it;
    size.value = it.size;
    drag = { it, dx: p.x - it.x, dy: p.y - it.y };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("is-dragging");
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const a = AREA[state.side];
    const p = point(e);
    drag.it.x = clamp(p.x - drag.dx, a.x, a.x + a.w);
    drag.it.y = clamp(p.y - drag.dy, a.y, a.y + a.h);
    render();
  });
  const end = () => {
    drag = null;
    canvas.classList.remove("is-dragging");
    render();
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const it = state.active;
    if (!d || !it) return;
    e.preventDefault();
    const a = AREA[state.side];
    const step = e.shiftKey ? 16 : 4;
    it.x = clamp(it.x + d[0] * step, a.x, a.x + a.w);
    it.y = clamp(it.y + d[1] * step, a.y, a.y + a.h);
    render();
  });

  // Start with a phrase so the shirt isn't empty, and only fetch images once the tool is near the screen.
  const start = () => {
    if (started) return;
    started = true;
    textInput.value = PHRASES[2].bisaya;
    setText(textInput.value);
    Promise.all([document.fonts.load("800 40px 'Unbounded Variable'"), document.fonts.load("800 40px 'Bricolage Grotesque Variable'")]).finally(ensure);
  };
  new IntersectionObserver((entries, io) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      start();
    }
  }, { rootMargin: "400px" }).observe(canvas);
}
