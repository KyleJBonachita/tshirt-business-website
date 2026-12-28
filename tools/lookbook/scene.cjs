// Lookbook photos for BAID, made in Playwright Chromium (canvas).
// 1. Print a design on a photo of a plain black tee (follows folds and light, keeps hair and skin in front).
// 2. Optional: cut the model out of a plain studio backdrop and set them into a location photo
//    (lens blur behind them, colour match, light wrap, grain).
// node tools/lookbook/scene.cjs tools/lookbook/scenes.json [only-this-out-name]
// Photos: download each job's "source" into tools/lookbook/photos/ (gitignored).
const { chromium } = require(process.env.PLAYWRIGHT_PATH || process.env.APPDATA + "/npm/node_modules/playwright");
const fs = require("fs");
const path = require("path");

const PAGE = `<script>
const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
const canvas = (w, h) => { const c = new OffscreenCanvas(w, h); return [c, c.getContext("2d", { willReadFrequently: true })]; };
const lum = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
const chroma = (d, i) => (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function blurF(a, W, H, r) { // separable box blur, 2 passes
  let s = a;
  for (let pass = 0; pass < 2; pass++) {
    const t = new Float32Array(W * H), o = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { let acc = 0; for (let x = -r; x <= r; x++) acc += s[y * W + clamp(x, 0, W - 1)];
      for (let x = 0; x < W; x++) { t[y * W + x] = acc / (2 * r + 1); acc += s[y * W + clamp(x + r + 1, 0, W - 1)] - s[y * W + clamp(x - r, 0, W - 1)]; } }
    for (let x = 0; x < W; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[clamp(y, 0, H - 1) * W + x];
      for (let y = 0; y < H; y++) { o[y * W + x] = acc / (2 * r + 1); acc += t[clamp(y + r + 1, 0, H - 1) * W + x] - t[clamp(y - r, 0, H - 1) * W + x]; } }
    s = o;
  }
  return s;
}

// ---- 1. print on the tee -------------------------------------------------------------------------
function printOn(g, W, H, design, p) {
  const w = Math.round(p.width), h = Math.round(p.width * design.height / design.width);
  let src = design, sw = design.width, sh = design.height;
  while (sw / 2 > w) { const [t, tg] = canvas(Math.round(sw / 2), Math.round(sh / 2)); tg.drawImage(src, 0, 0, t.width, t.height); src = t; sw = t.width; sh = t.height; }
  const [D, dg] = canvas(w, h); dg.imageSmoothingQuality = "high"; dg.drawImage(src, 0, 0, w, h);
  const dd = dg.getImageData(0, 0, w, h).data;
  const rot = (p.rot || 0) * Math.PI / 180, cos = Math.cos(rot), sin = Math.sin(rot);
  const cx = p.cx, cy = p.top + h / 2, m = 30;
  const x0 = Math.max(0, Math.floor(cx - w / 2 - h * Math.abs(sin) - m)), y0 = Math.max(0, Math.floor(p.top - m));
  const x1 = Math.min(W, Math.ceil(cx + w / 2 + h * Math.abs(sin) + m)), y1 = Math.min(H, Math.ceil(p.top + h + m));
  const RW = x1 - x0, RH = y1 - y0, img = g.getImageData(x0, y0, RW, RH), pd = img.data;
  const L = new Float32Array(RW * RH);
  for (let i = 0; i < RW * RH; i++) L[i] = lum(pd, i * 4);
  const Lb = blurF(L, RW, RH, Math.max(2, Math.round(w / 90)));
  const dark = p.dark ?? 0.3, maxChroma = p.chroma ?? 0.09;
  const tee = new Float32Array(RW * RH);
  let sum = 0, n = 0;
  for (let i = 0; i < RW * RH; i++) {
    const t = clamp((dark + 0.06 - L[i]) / 0.1, 0, 1) * clamp((maxChroma + 0.04 - chroma(pd, i * 4)) / 0.06, 0, 1);
    tee[i] = t; if (t > 0.9) { sum += Lb[i]; n++; }
  }
  const teeSoft = blurF(tee, RW, RH, 1);
  const mL = Math.max(0.02, sum / Math.max(1, n));
  const disp = p.disp ?? w / 40, shade = p.shade ?? 0.6, tex = p.tex ?? 0.9;
  const sample = (u, v) => {
    if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return null;
    const ix = u | 0, iy = v | 0, fx = u - ix, fy = v - iy, o = [0, 0, 0, 0];
    for (const [ox, oy, wt] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
      const k = ((iy + oy) * w + ix + ox) * 4, a = dd[k + 3] / 255;
      o[0] += dd[k] * a * wt; o[1] += dd[k + 1] * a * wt; o[2] += dd[k + 2] * a * wt; o[3] += a * wt;
    }
    if (o[3] > 0) { o[0] /= o[3]; o[1] /= o[3]; o[2] /= o[3]; }
    return o;
  };
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    const i = y * RW + x, gx = x + x0 - cx, gy = y + y0 - cy;
    const xl = Math.max(0, x - 2), xr = Math.min(RW - 1, x + 2), yu = Math.max(0, y - 2), yd = Math.min(RH - 1, y + 2);
    const dx = (Lb[y * RW + xr] - Lb[y * RW + xl]) / mL, dy = (Lb[yd * RW + x] - Lb[yu * RW + x]) / mL;
    const s = sample(gx * cos + gy * sin + w / 2 + dx * disp, -gx * sin + gy * cos + h / 2 + dy * disp);
    if (!s || s[3] <= 0 || teeSoft[i] <= 0) continue;
    const light = 1 - shade + shade * clamp(Lb[i] / mL, 0.5, 1.45);
    const hi = Math.max(0, Lb[i] - mL * 1.25) * 255 * 0.55, grain = (L[i] - Lb[i]) * 255 * tex;
    const a = s[3] * teeSoft[i] * (p.opacity ?? 0.96);
    for (let c = 0; c < 3; c++) pd[i * 4 + c] = pd[i * 4 + c] * (1 - a) + clamp(s[c] * light + hi + grain, 0, 255) * a;
  }
  g.putImageData(img, x0, y0);
}

// Make a coloured or washed tee true black, keeping its folds: dark pixels in each box are pulled to
// neutral grey (desat) and darkened (gain). Skin and hair are skipped by brightness and colour.
function blacken(g, W, H, list) {
  for (const b of [].concat(list)) {
    const [x, y, w, h] = b.box, img = g.getImageData(x, y, w, h), d = img.data;
    for (let i = 0; i < w * h; i++) {
      const k = i * 4, L = lum(d, k);
      const t = clamp((b.below + 0.05 - L) / 0.1, 0, 1) * clamp(((b.chroma ?? 0.12) + 0.05 - chroma(d, k)) / 0.05, 0, 1);
      if (!t) continue;
      const grey = (d[k] + d[k + 1] + d[k + 2]) / 3, f = b.gain ?? 0.8, ds = b.desat ?? 1;
      for (let c = 0; c < 3; c++) d[k + c] = d[k + c] * (1 - t) + (d[k + c] * (1 - ds) + grey * ds) * f * t;
    }
    g.putImageData(img, x, y);
  }
}

// ---- 2. cut out of a plain backdrop --------------------------------------------------------------
function cutout(g, W, H, k) {
  const d = g.getImageData(0, 0, W, H).data;
  // backdrop model: quadratic per channel, fitted to light samples along the top, left and right edges
  const S = [];
  const add = (x, y) => { const i = (y * W + x) * 4; if (lum(d, i) > (k.minBg ?? 0.55)) S.push([x / W, y / H, d[i], d[i + 1], d[i + 2]]); };
  for (let x = 0; x < W; x += 6) for (let y = 0; y < 30; y += 6) add(x, y);
  for (let y = 0; y < H * (k.sideTo ?? 0.92); y += 6) for (let x = 0; x < 30; x += 6) { add(x, y); add(W - 1 - x, y); }
  for (const r of k.extra || []) for (let y = r[1]; y < r[1] + r[3]; y += 6) for (let x = r[0]; x < r[0] + r[2]; x += 6) add(x, y);
  const basis = (u, v) => [1, u, v, u * u, v * v, u * v];
  const coef = [2, 3, 4].map((ch) => {
    const A = Array.from({ length: 6 }, () => new Float64Array(7));
    for (const s of S) { const b = basis(s[0], s[1]); for (let r = 0; r < 6; r++) { for (let c = 0; c < 6; c++) A[r][c] += b[r] * b[c]; A[r][6] += b[r] * s[ch]; } }
    for (let c = 0; c < 6; c++) { let p = c; for (let r = c + 1; r < 6; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < 6; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let q = c; q < 7; q++) A[r][q] -= f * A[c][q]; } }
    return A.map((row, r) => row[6] / row[r]);
  });
  const bgAt = (x, y) => { const b = basis(x / W, y / H); return coef.map((cf) => cf.reduce((s, v, i) => s + v * b[i], 0)); };
  const dist = new Float32Array(W * H), bgc = new Float32Array(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, b = bgAt(x, y);
    bgc[i * 3] = b[0]; bgc[i * 3 + 1] = b[1]; bgc[i * 3 + 2] = b[2];
    dist[i] = Math.hypot(d[i * 4] - b[0], d[i * 4 + 1] - b[1], d[i * 4 + 2] - b[2]);
  }
  const t0 = k.t0 ?? 14, t1 = k.t1 ?? 42;
  // background = everything reachable from the edges through backdrop-coloured pixels
  const bg = new Uint8Array(W * H), stack = [];
  const seed = (x, y) => { const i = y * W + x; if (!bg[i] && dist[i] < t1) { bg[i] = 1; stack.push(i); } };
  for (let x = 0; x < W; x++) seed(x, 0);
  for (let y = 0; y < H * (k.sideTo ?? 0.92); y++) { seed(0, y); seed(W - 1, y); }
  while (stack.length) { const i = stack.pop(), x = i % W, y = (i / W) | 0;
    if (x > 0) seed(x - 1, y); if (x < W - 1) seed(x + 1, y); if (y > 0) seed(x, y - 1); if (y < H - 1) seed(x, y + 1); }
  let alpha = new Float32Array(W * H);
  // reachable backdrop gets a soft edge; backdrop colour caught between arm and body is keyed out too
  // inside the outline, eye whites and skin highlights stay solid
  const h0 = k.h0 ?? 9, h1 = k.h1 ?? 22; // inside the outline only near-exact backdrop colour (seen through curls) is keyed
  for (let i = 0; i < W * H; i++) alpha[i] = bg[i] ? clamp((dist[i] - t0) / (t1 - t0), 0, 1) : clamp((dist[i] - h0) / (h1 - h0), 0, 1);
  // k.solid: ellipses [cx, cy, rx, ry] that are always the model (a face whose eye whites match the backdrop)
  for (const [ex, ey, rx, ry] of k.solid || []) for (let y = Math.max(0, ey - ry); y < Math.min(H, ey + ry); y++) for (let x = Math.max(0, ex - rx); x < Math.min(W, ex + rx); x++) if (((x - ex) / rx) ** 2 + ((y - ey) / ry) ** 2 <= 1) alpha[y * W + x] = 1;
  // choke: pull the edge in by k.choke px (3x3 minimum), so no backdrop halo is left around hair and shoulders
  for (let n = 0; n < (k.choke || 0); n++) {
    const e = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let m = 1; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const v = alpha[clamp(y + dy, 0, H - 1) * W + clamp(x + dx, 0, W - 1)]; if (v < m) m = v; }
      e[y * W + x] = m;
    }
    alpha = e;
  }
  const out = g.getImageData(0, 0, W, H), o = out.data;
  for (let i = 0; i < W * H; i++) {
    const a = alpha[i];
    if (a > 0.03 && a < 0.97) for (let c = 0; c < 3; c++) o[i * 4 + c] = clamp((d[i * 4 + c] - (1 - a) * bgc[i * 3 + c]) / a, 0, 255);
    o[i * 4 + 3] = Math.round(a * 255);
  }
  // decontaminate: edge pixels (hair strands) take the colour of the solid model nearby, so no backdrop tint is left
  const R = k.decon ?? 7;
  if (R) {
    const wt = new Float32Array(W * H), cr = new Float32Array(W * H), cg = new Float32Array(W * H), cb = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) if (alpha[i] > 0.97) { wt[i] = 1; cr[i] = o[i * 4]; cg[i] = o[i * 4 + 1]; cb[i] = o[i * 4 + 2]; }
    const bw = blurF(wt, W, H, R), br = blurF(cr, W, H, R), bgr = blurF(cg, W, H, R), bb = blurF(cb, W, H, R);
    for (let i = 0; i < W * H; i++) {
      const a = alpha[i];
      if (a <= 0.01 || a > 0.97 || bw[i] < 0.02) continue;
      const t = Math.min(1, (1 - a) * 1.6);
      o[i * 4] = o[i * 4] * (1 - t) + (br[i] / bw[i]) * t;
      o[i * 4 + 1] = o[i * 4 + 1] * (1 - t) + (bgr[i] / bw[i]) * t;
      o[i * 4 + 2] = o[i * 4 + 2] * (1 - t) + (bb[i] / bw[i]) * t;
    }
  }
  g.putImageData(out, 0, 0);
  return alpha;
}

// ---- 3. set into a location photo ----------------------------------------------------------------
async function sceneComp(subject, alpha, SW, SH, job) {
  const sc = job.scene, [OW, OH] = job.size;
  const photo = await load(sc.photo);
  const [cxs, cys, cws, chs] = sc.crop || [0, 0, photo.width, photo.height];
  const kx = OW / cws, blurPx = sc.blur ?? 6, m = Math.ceil(blurPx * 3);
  const [B, bg] = canvas(OW + 2 * m, OH + 2 * m);
  bg.drawImage(photo, cxs - m / kx, cys - m / kx, cws + 2 * m / kx, chs + 2 * m / kx, 0, 0, OW + 2 * m, OH + 2 * m);
  const [Bb, bbg] = canvas(OW, OH);
  bbg.filter = "blur(" + blurPx + "px)"; bbg.drawImage(B, -m, -m); bbg.filter = "none";
  const bd = bbg.getImageData(0, 0, OW, OH).data;
  // subject placement: photo bottom at place.bottom, model's head-to-bottom height = place.height
  let top = SH; for (let y = 0; y < SH && top === SH; y += 2) for (let x = 0; x < SW; x += 4) if (alpha[y * SW + x] > 0.6) { top = y; break; }
  const k = job.place.scale ?? job.place.height / (SH - top), dw = SW * k, dh = SH * k;
  const dx = job.place.x - job.place.anchor * k, dy = job.place.bottom - dh;
  const [P, pg] = canvas(OW, OH); pg.imageSmoothingQuality = "high"; pg.drawImage(subject, dx, dy, dw, dh);
  const pdI = pg.getImageData(0, 0, OW, OH), pd = pdI.data;
  // colour match: tint the model toward the scene's light, matching overall exposure a little
  let sr = 0, sg = 0, sb = 0, sn = 0, pr = 0, pgc = 0, pb = 0, pn = 0;
  for (let i = 0; i < OW * OH; i += 7) { const a = pd[i * 4 + 3] / 255; if (a < 0.1) { sr += bd[i * 4]; sg += bd[i * 4 + 1]; sb += bd[i * 4 + 2]; sn++; } else if (a > 0.9) { pr += pd[i * 4]; pgc += pd[i * 4 + 1]; pb += pd[i * 4 + 2]; pn++; } }
  sr /= sn; sg /= sn; sb /= sn; pr /= pn; pgc /= pn; pb /= pn;
  const sl = (sr + sg + sb) / 3, pl = (pr + pgc + pb) / 3, tint = sc.tint ?? 0.3;
  const gain = [sr / sl, sg / sl, sb / sl].map((v, c) => 1 + (v / ([pr, pgc, pb][c] / pl) - 1) * tint);
  const expo = clamp(Math.pow(sl / Math.max(1, pl), sc.expo ?? 0.12), 0.85, 1.2) * (sc.gain ?? 1);
  const warm = sc.warm || [1, 1, 1];
  // light wrap: the blurred scene glows slightly into the model's edges
  const A = new Float32Array(OW * OH); for (let i = 0; i < OW * OH; i++) A[i] = pd[i * 4 + 3] / 255;
  const Ab = blurF(A, OW, OH, Math.max(3, Math.round(OW / 260)));
  const [O, og] = canvas(OW, OH), oI = og.createImageData(OW, OH), o = oI.data;
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
  const wrap = sc.wrap ?? 0.55, grain = sc.grain ?? 5, cxm = OW / 2, cym = OH / 2, vig = sc.vignette ?? 0.1;
  for (let i = 0; i < OW * OH; i++) {
    const a = A[i], k4 = i * 4, x = i % OW, y = (i / OW) | 0, n = rnd() * grain;
    const edge = a > 0 ? clamp((1 - Ab[i]) * 2, 0, 1) * a : 0;
    const v = 1 - vig * Math.pow(Math.hypot((x - cxm) / cxm, (y - cym) / cym) / 1.414, 2);
    for (let c = 0; c < 3; c++) {
      const s = clamp(pd[k4 + c] * gain[c] * expo * warm[c] + bd[k4 + c] * edge * wrap, 0, 255);
      o[k4 + c] = clamp((bd[k4 + c] * (1 - a) + s * a) * v + n, 0, 255);
    }
    o[k4 + 3] = 255;
  }
  og.putImageData(oI, 0, 0);
  return O;
}

window.run = async (job) => {
  const photo = await load(job.photo);
  const W = photo.width, H = photo.height, [C, g] = canvas(W, H);
  g.drawImage(photo, 0, 0);
  if (job.blacken) blacken(g, W, H, job.blacken);
  const alpha = job.scene ? cutout(g, W, H, job.key || {}) : null; // cut out first, so the print is never mistaken for backdrop
  if (job.print) printOn(g, W, H, await load(job.print.design), job.print);
  let out = C;
  if (job.debug && job.print) { // print box and centre line, to check centering
    const d = await load(job.print.design), h = job.print.width * d.height / d.width;
    g.strokeStyle = "#ff2bd6"; g.lineWidth = 3; g.strokeRect(job.print.cx - job.print.width / 2, job.print.top, job.print.width, h);
    g.beginPath(); g.moveTo(job.print.cx, job.print.top - 400); g.lineTo(job.print.cx, job.print.top + h + 300); g.stroke();
  }
  if (job.scene) out = await sceneComp(C, alpha, W, H, job);
  const [cx, cy, cw, ch] = job.crop || [0, 0, out.width, out.height];
  const ow = job.outW || cw, oh = Math.round(ow * ch / cw), [F, fg] = canvas(ow, oh);
  fg.imageSmoothingQuality = "high"; fg.drawImage(out, cx, cy, cw, ch, 0, 0, ow, oh);
  const blob = await F.convertToBlob({ type: job.type || "image/webp", quality: job.quality || 0.82 });
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(bin);
};
document.title = "ready";
</script>`;

(async () => {
  const [file, only] = process.argv.slice(2);
  const jobs = JSON.parse(fs.readFileSync(file, "utf8")).filter((j) => !only || j.out.includes(only));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.waitForFunction(() => document.title === "ready");
  const data = (f) => `data:${f.endsWith(".png") ? "image/png" : "image/jpeg"};base64,${fs.readFileSync(f).toString("base64")}`;
  for (const job of jobs) {
    const j = { ...job, photo: data(job.photo) };
    if (job.print) j.print = { ...job.print, design: data(job.print.design) };
    if (job.scene) j.scene = { ...job.scene, photo: data(job.scene.photo) };
    const t = Date.now();
    const b64 = await page.evaluate((x) => window.run(x), j);
    fs.mkdirSync(path.dirname(job.out), { recursive: true });
    fs.writeFileSync(job.out, Buffer.from(b64, "base64"));
    console.log(`${job.out}  ${Math.round(fs.statSync(job.out).size / 1024)} KB  ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  await browser.close();
})();
