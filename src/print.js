import "@fontsource-variable/unbounded/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./styles/base.css";
import "./styles/print.css";

import { initNav } from "./modules/nav.js";
import { initLinks } from "./modules/links.js";
import { initPricing } from "./modules/pricing.js";
import { initTool } from "./modules/tool.js";

for (const [name, init] of Object.entries({ initNav, initLinks, initPricing, initTool })) {
  try {
    init();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
}
