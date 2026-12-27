// Runs inside Chromium: draws one mockup at a time for render.mjs to capture.
import "@fontsource-variable/unbounded/index.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import { installDefs, renderShirt, geometry } from "./shirt.js";
import { PRODUCTS, SHADES, BLANK_SHADES, art } from "./designs.js";

installDefs();
const stage = document.getElementById("stage");
const crop = document.getElementById("crop");
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const pad = (svg, vb = "-14 -8 628 628") => svg.setAttribute("viewBox", vb);

window.mock = {
  products: PRODUCTS.map((p) => ({ id: p.id, shades: p.shades })),
  blanks: BLANK_SHADES,
  async product(id, shade, side) {
    const p = byId[id];
    stage.style.width = stage.style.height = "800px";
    stage.innerHTML = renderShirt({ color: SHADES[shade], fit: p.fit, side, print: art(p, side, geometry(p.fit).labelY), labelLines: p.label });
    pad(stage.querySelector("svg"));
    // wait for the print files inside the SVG before render.mjs takes the picture
    await Promise.all([...stage.querySelectorAll("image")].map((im) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = im.getAttribute("href"); })));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  },
  // Preview-tool layers: "under" is the flat garment, "over" is shading, collar and outline.
  blank(shade, side, layer) {
    stage.innerHTML = renderShirt({ color: SHADES[shade], fit: "regular", side, shadow: layer === "under", labelLines: ["BAID™ PRINT", "M · 100% COTTON", "MADE TO ORDER"] });
    const svg = stage.querySelector("svg");
    pad(svg);
    const drop = layer === "under" ? [".shirt__shade", ".shirt__collar", ".shirt__outline"] : [".shirt__drop", ".shirt__base", ".shirt__heather", ".shirt__knit"];
    stage.style.width = stage.style.height = "720px";
    drop.forEach((s) => svg.querySelectorAll(s).forEach((el) => el.remove()));
  },
  label(id) {
    const p = byId[id];
    crop.innerHTML = renderShirt({ color: SHADES[p.shades[0]], fit: p.fit, side: "front", shadow: false, labelLines: p.label });
    crop.querySelector("svg").setAttribute("viewBox", "222 36 156 94");
  },
  toWebp(b64, q) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        resolve(c.toDataURL("image/webp", q).split(",")[1]);
      };
      img.onerror = reject;
      img.src = `data:image/png;base64,${b64}`;
    });
  },
};

await Promise.all([
  document.fonts.load("900 52px 'Unbounded Variable'"),
  document.fonts.load("500 12px 'Geist Variable'"),
  document.fonts.load("600 12px 'Geist Mono Variable'"),
]);
window.ready = true;
