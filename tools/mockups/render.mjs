// Renders BAID product mockups, preview-tool blanks and neck-label close-ups to WebP in public/img.
// Uses Playwright's Chromium (set PLAYWRIGHT_PATH if it isn't the global install). Run from the project root.
import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || `${process.env.APPDATA}/npm/node_modules/playwright`);

const server = await createServer({ root: process.cwd(), logLevel: "error", server: { host: "127.0.0.1", port: 5199, strictPort: true } });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 1 });
await page.goto("http://127.0.0.1:5199/tools/mockups/render.html");
await page.waitForFunction(() => window.ready === true);
const { products, blanks } = await page.evaluate(() => ({ products: window.mock.products, blanks: window.mock.blanks }));

const OUT = "public/img";
await Promise.all(["drop01", "blanks", "labels"].map((d) => mkdir(`${OUT}/${d}`, { recursive: true })));
let count = 0;
async function shoot(selector, file, quality = 0.84) {
  await page.waitForTimeout(60);
  const png = await page.locator(selector).screenshot({ omitBackground: true });
  const webp = await page.evaluate(([b64, q]) => window.mock.toWebp(b64, q), [png.toString("base64"), quality]);
  await writeFile(file, Buffer.from(webp, "base64"));
  count++;
}

const only = process.argv[2];
for (const p of only && only !== "products" ? [] : products) {
  for (const shade of p.shades) {
    for (const side of ["front", "back"]) {
      await page.evaluate(([id, sh, sd]) => window.mock.product(id, sh, sd), [p.id, shade, side]);
      await shoot("#stage", `${OUT}/drop01/${p.id}-${shade}-${side}.webp`);
    }
  }
  await page.evaluate((id) => window.mock.label(id), p.id);
  await shoot("#crop", `${OUT}/labels/${p.id}.webp`, 0.86);
}
for (const shade of only && only !== "blanks" ? [] : blanks) {
  for (const side of ["front", "back"]) {
    for (const layer of ["under", "over"]) {
      await page.evaluate(([sh, sd, l]) => window.mock.blank(sh, sd, l), [shade, side, layer]);
      await shoot("#stage", `${OUT}/blanks/${shade}-${side}-${layer}.webp`, 0.8);
    }
  }
}
await browser.close();
await server.close();
console.log(`rendered ${count} images to ${OUT}`);
