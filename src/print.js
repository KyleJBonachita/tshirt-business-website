import "@fontsource-variable/bricolage-grotesque/index.css";
import "@fontsource-variable/figtree/index.css";
import "@fontsource-variable/unbounded/index.css";
import "./styles/base.css";
import "./styles/print.css";

import { initNav } from "./modules/nav.js";
import { initLinks } from "./modules/links.js";
import { initPricing } from "./modules/pricing.js";
import { initTool } from "./modules/tool.js";
import { initTextures } from "./modules/textures.js";
import { initFlies } from "./modules/sections.js";

for (const [name, init] of Object.entries({ initTextures, initNav, initLinks, initPricing, initTool, initFlies })) {
  try {
    init();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
}
