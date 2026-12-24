import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/fraunces/soft-italic.css";
import "@fontsource-variable/caveat/wght.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "./styles/base.css";
import "./styles/components.css";
import "./styles/sections.css";
import "./styles/studio.css";

import { paintTextures, tearEdges } from "./modules/textures.js";
import { installDefs } from "./modules/shirt.js";
import { hydrateIcons } from "./modules/icons.js";
import { initMotion, ScrollTrigger } from "./modules/motion.js";
import { initNav } from "./modules/nav.js";
import { initHero } from "./modules/hero.js";
import { initTela } from "./modules/tela.js";
import { initTinta } from "./modules/tinta.js";
import { initProcess } from "./modules/process.js";
import { initStudio } from "./modules/studio.js";
import { initGallery } from "./modules/gallery.js";
import { initPricing } from "./modules/pricing-ui.js";
import { initCoverage } from "./modules/coverage-ui.js";
import { initFaq } from "./modules/faq.js";
import { initOrder } from "./modules/order.js";
import { initDock } from "./modules/dock.js";

window.__tt = true;
paintTextures();
installDefs();
hydrateIcons();
tearEdges();

const motion = initMotion();
// Each section boots on its own, so one failure can't take the rest of the page down.
const boot = (name, fn) => {
  try {
    fn(motion);
  } catch (err) {
    console.error(`[${name}]`, err);
  }
};
boot("nav", initNav);
boot("hero", initHero);
boot("tela", initTela);
boot("tinta", initTinta);
boot("process", initProcess);
boot("studio", initStudio);
boot("gallery", initGallery);
boot("pricing", initPricing);
boot("coverage", initCoverage);
boot("faq", initFaq);
boot("order", initOrder);
boot("dock", initDock);
hydrateIcons();
boot("reveals", () => motion.reveals());

document.fonts?.ready.then(() => ScrollTrigger.refresh());
window.addEventListener("load", () => ScrollTrigger.refresh());
