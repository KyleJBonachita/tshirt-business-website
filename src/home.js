import "@fontsource-variable/unbounded/index.css";
import "@fontsource/anton/400.css";
import "./styles/base.css";
import "./styles/home.css";

import { initNav } from "./modules/nav.js";
import { initShop } from "./modules/shop.js";
import { initLinks } from "./modules/links.js";

for (const [name, init] of Object.entries({ initNav, initShop, initLinks })) {
  try {
    init();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
}
