import "@fontsource-variable/unbounded/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./styles/base.css";
import "./styles/home.css";

import { initMotion, ScrollTrigger } from "./modules/motion.js";
import { initNav } from "./modules/nav.js";
import { initShop } from "./modules/shop.js";
import { initDrop } from "./modules/drop.js";
import { initIntro } from "./modules/intro.js";
import { initPrints } from "./modules/prints.js";
import { initFilm, initFlaps, initOrigin, initCoin } from "./modules/scenes.js";
import { initSparks } from "./modules/sparks.js";
import { initGauge } from "./modules/gauge.js";
import { initLinks } from "./modules/links.js";

const safe = (name, fn) => {
  try {
    return fn();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
};

safe("motion", initMotion);
safe("nav", initNav);
const open = safe("shop", initShop) || (() => {});
safe("drop", () => initDrop(open));
// pinned sections are created top to bottom so ScrollTrigger measures them in order
safe("intro", initIntro);
safe("prints", initPrints);
safe("film", initFilm);
safe("flaps", initFlaps);
safe("origin", initOrigin);
safe("coin", initCoin);
safe("sparks", initSparks);
safe("gauge", initGauge);
safe("links", initLinks);
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener("load", () => ScrollTrigger.refresh());
