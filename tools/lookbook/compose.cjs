// Composite a print-ready back design onto a photo of a plain black tee (runs in Playwright Chromium).
// node tools/lookbook/compose.cjs tools/lookbook/jobs.json   (download the photos listed as "source" in jobs.json into tools/lookbook/photos/)
const { chromium } = require(process.env.APPDATA + "/npm/node_modules/playwright");
const fs = require("fs");
const path = require("path");

const PAGE = `<canvas id="c"></canvas><script>
const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
window.compose = async (job) => {
  const photo = await load(job.photo), design = await load(job.design);
  const W = photo.width, H = photo.height;
  const P = new OffscreenCanvas(W, H), pg = P.getContext("2d");
  pg.drawImage(photo, 0, 0);
  // Optional paint-out: remove an existing light print by diffusing the surrounding dark fabric into it.
  if (job.inpaint) {
    const [ix, iy, iw, ih] = job.inpaint, thr = job.inpaintThr ?? 0.3;
    const id = pg.getImageData(ix, iy, iw, ih), p = id.data, N = iw * ih;
    const lum = (k) => (0.2126 * p[k] + 0.7152 * p[k + 1] + 0.0722 * p[k + 2]) / 255;
    let hole = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (lum(i * 4) > thr) hole[i] = 1;
    for (let pass = 0; pass < (job.inpaintGrow ?? 3); pass++) {
      const g = hole.slice();
      for (let y = 1; y < ih - 1; y++) for (let x = 1; x < iw - 1; x++) { const i = y * iw + x; if (!hole[i] && (hole[i - 1] || hole[i + 1] || hole[i - iw] || hole[i + iw])) g[i] = 1; }
      hole = g;
    }
    const ch = [0, 1, 2].map((c) => { const a = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = p[i * 4 + c]; return a; });
    for (const a of ch) { const vals = []; for (let i = 0; i < N; i++) if (!hole[i]) vals.push(a[i]); vals.sort((u, v) => u - v); const med = vals[vals.length >> 1] || 20; for (let i = 0; i < N; i++) if (hole[i]) a[i] = med; }
    for (let it = 0; it < (job.inpaintIter ?? 260); it++) for (const a of ch) for (let y = 1; y < ih - 1; y++) for (let x = 1; x < iw - 1; x++) { const i = y * iw + x; if (hole[i]) a[i] = (a[i - 1] + a[i + 1] + a[i - iw] + a[i + iw]) * 0.25; }
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
    for (let i = 0; i < N; i++) if (hole[i]) { const n = rnd() * (job.inpaintNoise ?? 7); for (let c = 0; c < 3; c++) p[i * 4 + c] = Math.max(0, Math.min(255, ch[c][i] + n)); }
    pg.putImageData(id, ix, iy);
  }
  const w = Math.round(job.width), h = Math.round(job.width * design.height / design.width);
  // high-quality step-down scaling of the 3300 px print file
  let src = design, sw = design.width, sh = design.height;
  while (sw / 2 > w) { const t = new OffscreenCanvas(Math.round(sw / 2), Math.round(sh / 2)); t.getContext("2d").drawImage(src, 0, 0, t.width, t.height); src = t; sw = t.width; sh = t.height; }
  const D = new OffscreenCanvas(w, h), dg = D.getContext("2d");
  dg.imageSmoothingQuality = "high"; dg.drawImage(src, 0, 0, w, h);
  const dd = dg.getImageData(0, 0, w, h).data;
  const rot = (job.rot || 0) * Math.PI / 180, cos = Math.cos(rot), sin = Math.sin(rot);
  const cx = job.cx, cy = job.top + h / 2;
  const m = 40, x0 = Math.max(0, Math.floor(cx - w / 2 - h * Math.abs(sin) - m)), y0 = Math.max(0, Math.floor(job.top - m));
  const x1 = Math.min(W, Math.ceil(cx + w / 2 + h * Math.abs(sin) + m)), y1 = Math.min(H, Math.ceil(job.top + h + m));
  const RW = x1 - x0, RH = y1 - y0;
  const img = pg.getImageData(x0, y0, RW, RH), pd = img.data;
  const L = new Float32Array(RW * RH);
  for (let i = 0; i < RW * RH; i++) L[i] = (0.2126 * pd[i * 4] + 0.7152 * pd[i * 4 + 1] + 0.0722 * pd[i * 4 + 2]) / 255;
  const blur = (a, r) => { const o = new Float32Array(a.length), t = new Float32Array(a.length);
    for (let y = 0; y < RH; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * RW + Math.min(RW - 1, Math.max(0, x))];
      for (let x = 0; x < RW; x++) { t[y * RW + x] = s / (2 * r + 1); s += a[y * RW + Math.min(RW - 1, x + r + 1)] - a[y * RW + Math.max(0, x - r)]; } }
    for (let x = 0; x < RW; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[Math.min(RH - 1, Math.max(0, y)) * RW + x];
      for (let y = 0; y < RH; y++) { o[y * RW + x] = s / (2 * r + 1); s += t[Math.min(RH - 1, y + r + 1) * RW + x] - t[Math.max(0, y - r) * RW + x]; } }
    return o; };
  const Lb = blur(blur(L, Math.max(2, Math.round(w / 90))), Math.max(2, Math.round(w / 90)));
  const dark = job.dark ?? 0.3;
  let sum = 0, n = 0;
  for (let i = 0; i < L.length; i++) if (L[i] < dark) { sum += Lb[i]; n++; }
  const mL = Math.max(0.02, sum / Math.max(1, n));
  const disp = job.disp ?? w / 40, shade = job.shade ?? 0.6, tex = job.tex ?? 0.9;
  const sample = (u, v) => { // bilinear sample of the design (premultiplied-free rgba)
    if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return null;
    const ix = u | 0, iy = v | 0, fx = u - ix, fy = v - iy, out = [0, 0, 0, 0];
    for (const [ox, oy, wt] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) {
      const k = ((iy + oy) * w + ix + ox) * 4, a = dd[k + 3] / 255;
      out[0] += dd[k] * a * wt; out[1] += dd[k + 1] * a * wt; out[2] += dd[k + 2] * a * wt; out[3] += a * wt;
    }
    if (out[3] > 0) { out[0] /= out[3]; out[1] /= out[3]; out[2] /= out[3]; }
    return out; };
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
    const i = y * RW + x, gx = x + x0 - cx, gy = y + y0 - cy;
    // fabric folds bend the print: offset along the shading gradient
    const xl = Math.max(0, x - 2), xr = Math.min(RW - 1, x + 2), yu = Math.max(0, y - 2), yd = Math.min(RH - 1, y + 2);
    const dx = (Lb[y * RW + xr] - Lb[y * RW + xl]) / mL, dy = (Lb[yd * RW + x] - Lb[yu * RW + x]) / mL;
    const u = (gx * cos + gy * sin) + w / 2 + dx * disp, v = (-gx * sin + gy * cos) + h / 2 + dy * disp;
    const s = sample(u, v);
    if (!s || s[3] <= 0) continue;
    const mask = Math.min(1, Math.max(0, (dark + 0.06 - L[i]) / 0.1));
    if (mask <= 0) continue;
    const sh = Math.min(1.45, Math.max(0.5, Lb[i] / mL));
    const light = 1 - shade + shade * sh;
    const hi = Math.max(0, Lb[i] - mL * 1.25) * 255 * 0.55;
    const grain = (L[i] - Lb[i]) * 255 * tex;
    const a = s[3] * mask * (job.opacity ?? 0.96);
    for (let c = 0; c < 3; c++) {
      const ink = Math.min(255, Math.max(0, s[c] * light + hi + grain));
      pd[i * 4 + c] = pd[i * 4 + c] * (1 - a) + ink * a;
    }
  }
  pg.putImageData(img, x0, y0);
  const [cX, cY, cW, cH] = job.crop || [0, 0, W, H];
  const outW = job.outW || cW, outH = Math.round(outW * cH / cW);
  const O = new OffscreenCanvas(outW, outH);
  O.getContext("2d").drawImage(P, cX, cY, cW, cH, 0, 0, outW, outH);
  const blob = await O.convertToBlob({ type: job.type || "image/webp", quality: job.quality || 0.82 });
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = ""; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(bin);
};
document.title = "ready";
</script>`;

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(PAGE);
  await page.waitForFunction(() => document.title === "ready");
  const toData = (f) => `data:${f.endsWith(".png") ? "image/png" : "image/jpeg"};base64,${fs.readFileSync(f).toString("base64")}`;
  for (const job of jobs) {
    const b64 = await page.evaluate((j) => window.compose(j), { ...job, photo: toData(job.photo), design: toData(job.design) });
    fs.mkdirSync(path.dirname(job.out), { recursive: true });
    fs.writeFileSync(job.out, Buffer.from(b64, "base64"));
    console.log("wrote", job.out, Math.round(Buffer.from(b64, "base64").length / 1024) + "KB");
  }
  await browser.close();
})();
