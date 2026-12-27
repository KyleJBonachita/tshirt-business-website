import "@fontsource-variable/unbounded/index.css";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./styles/base.css";
import "./styles/hero.css";
import "./styles/wear.css";
import "./styles/print.css";

import { initSides } from "./modules/side.js";
import { initNav } from "./modules/nav.js";
import { initDrop } from "./modules/drop.js";
import { initLook } from "./modules/look.js";
import { initLinks } from "./modules/links.js";
import { initPricing } from "./modules/pricing.js";
import { initTool } from "./modules/tool.js";
import { initReveal } from "./modules/reveal.js";

for (const [name, init] of Object.entries({ initSides, initNav, initLook, initDrop, initLinks, initPricing, initTool, initReveal })) {
  try {
    init();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
}
