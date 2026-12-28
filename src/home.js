import "@fontsource-variable/bricolage-grotesque/index.css";
import "@fontsource-variable/figtree/index.css";
import "@fontsource-variable/unbounded/index.css";
import "./styles/base.css";
import "./styles/home.css";

import { initMotion } from "./modules/motion.js";
import { initTextures } from "./modules/textures.js";
import { initNav } from "./modules/nav.js";
import { initHero } from "./modules/hero.js";
import { initTees } from "./modules/tees.js";
import { initLines, initLookbook, initFlies, initReveals } from "./modules/sections.js";
import { initLinks } from "./modules/links.js";

for (const [name, init] of Object.entries({ initMotion, initTextures, initNav, initHero, initTees, initLines, initLookbook, initFlies, initLinks, initReveals })) {
  try {
    init();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
}
