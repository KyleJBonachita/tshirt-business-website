// Canva-style surfaces painted once on a canvas and exposed as CSS variables (short blob: URLs keep style recalcs cheap).
import { rng } from "../lib/random.js";

function paint(w, h, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d"), w, h);
  const bin = atob(canvas.toDataURL("image/png").split(",")[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
}

const noise = (seed, maxA, lightShare = 0.5, light = 255) => (g, w, h) => {
  const img = g.createImageData(w, h);
  const r = rng(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() < lightShare ? light : 0;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = r() * maxA;
  }
  g.putImageData(img, 0, 0);
};

const fibers = (g, w, h) => {
  const r = rng(19);
  g.lineCap = "round";
  for (let i = 0; i < 170; i++) {
    const x = r() * w, y = r() * h, len = 6 + r() * 22, a = r() * Math.PI * 2;
    g.strokeStyle = r() > 0.45 ? `rgba(120,90,50,${0.05 + r() * 0.07})` : `rgba(255,255,255,${0.18 + r() * 0.2})`;
    g.lineWidth = 0.6 + r() * 0.9;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a + 0.6) * len * 0.5, y + Math.sin(a + 0.6) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(90,60,30,${0.05 + r() * 0.08})`;
    g.beginPath();
    g.arc(r() * w, r() * h, 0.4 + r() * 1.1, 0, Math.PI * 2);
    g.fill();
  }
};

const specks = (g, w, h) => {
  const r = rng(29);
  for (let i = 0; i < 46; i++) {
    const x = r() * w, y = r() * h, s = 18 + r() * 60;
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    grd.addColorStop(0, `rgba(255,255,255,${0.02 + r() * 0.025})`);
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgba(255,248,230,${0.05 + r() * 0.14})`;
    g.beginPath();
    g.arc(r() * w, r() * h, 0.3 + r() * 0.9, 0, Math.PI * 2);
    g.fill();
  }
};

const knit = (g, w, h) => {
  g.fillStyle = "rgba(0,0,0,0)";
  g.fillRect(0, 0, w, h);
  g.lineCap = "round";
  for (let x = 0; x < w; x += 8) {
    for (let y = 0; y < h; y += 10) {
      g.strokeStyle = "rgba(0,0,0,0.55)";
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(x + 0.6, y);
      g.quadraticCurveTo(x + 2.2, y + 5, x + 4, y + 10);
      g.moveTo(x + 7.4, y);
      g.quadraticCurveTo(x + 5.8, y + 5, x + 4, y + 10);
      g.stroke();
      g.strokeStyle = "rgba(255,255,255,0.45)";
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x + 2, y + 0.5);
      g.quadraticCurveTo(x + 3.2, y + 4.6, x + 4, y + 8);
      g.stroke();
    }
  }
};

const kraft = (g, w, h) => {
  const r = rng(41);
  noise(43, 40, 0.4)(g, w, h);
  g.lineCap = "round";
  for (let i = 0; i < 120; i++) {
    const x = r() * w, y = r() * h, len = 4 + r() * 14, a = r() * Math.PI;
    g.strokeStyle = r() > 0.5 ? `rgba(70,45,15,${0.12 + r() * 0.15})` : `rgba(255,240,210,${0.15 + r() * 0.2})`;
    g.lineWidth = 0.5 + r() * 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.stroke();
  }
};

// Mostly opaque with random holes: makes rubber stamps look inked by hand.
const distress = (g, w, h) => {
  g.fillStyle = "#000";
  g.fillRect(0, 0, w, h);
  const r = rng(53);
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 420; i++) {
    g.fillStyle = `rgba(0,0,0,${0.4 + r() * 0.6})`;
    g.beginPath();
    g.arc(r() * w, r() * h, 0.4 + r() * 1.6, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = "source-over";
};

export function paintTextures() {
  const root = document.documentElement.style;
  const set = (name, url) => root.setProperty(name, `url("${url}")`);
  try {
    set("--tex-grain", paint(220, 220, noise(7, 30)));
    set("--tex-grain-light", paint(220, 220, noise(11, 22, 0.8)));
    set("--tex-fiber", paint(420, 420, fibers));
    set("--tex-speck", paint(320, 320, specks));
    set("--tex-knit", paint(64, 80, knit));
    set("--tex-kraft", paint(200, 200, kraft));
    set("--tex-grain-mask", paint(160, 160, distress));
    document.documentElement.classList.add("has-tex");
  } catch (e) {
    console.warn("Textures unavailable", e);
  }
}

/* ---------- torn paper ---------- */
function tearPath(r, steps = 72) {
  let d = "M0,30 ";
  for (let s = 0; s <= steps; s++) {
    const x = (s / steps) * 1200;
    const y = 5 + r() * 13 + (s % 3 === 0 ? r() * 7 : 0);
    d += `L${x.toFixed(1)},${y.toFixed(1)} `;
  }
  return d + "L1200,30 Z";
}

function tearPolygon(r, n = 16, amp = 4) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([(i / n) * 100, r() * amp]);
  for (let i = 1; i < 6; i++) pts.push([100 - r() * 1.6, (i / 6) * 100]);
  for (let i = n; i >= 0; i--) pts.push([(i / n) * 100, 100 - r() * amp]);
  for (let i = 5; i > 0; i--) pts.push([r() * 1.6, (i / 6) * 100]);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`;
}

export function tearEdges() {
  document.querySelectorAll("[data-torn]").forEach((el, i) => {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 30' preserveAspectRatio='none'><path d='${tearPath(rng(101 + i * 17))}'/></svg>`;
    el.style.setProperty("--tear", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    if (!el.querySelector("i")) el.append(document.createElement("i"));
  });
  document.querySelectorAll("[data-tear]").forEach((el, i) => el.style.setProperty("--tear-clip", tearPolygon(rng(300 + i * 13))));
}
