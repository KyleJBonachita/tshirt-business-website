// Floating "your pick" pill: blank, colour, method and price per shirt, following the shared store.
import { store } from "../store.js";
import { blankById, colorById } from "../data/shirts.js";
import { METHODS, estimate, peso } from "../lib/pricing.js";
import { $ } from "./ui.js";
import { ScrollTrigger } from "./motion.js";

export function initDock() {
  const dock = $("#dock");
  const render = (s) => {
    const b = blankById(s.blank);
    const c = colorById(s.color);
    const e = estimate({ blank: s.blank, method: s.method, qty: s.qty, locations: s.locations, inks: s.inks, dark: !!c.dark, rush: s.rush });
    $("#dock-swatch").style.setProperty("--c", c.hex);
    $("#dock-label").textContent = `${b.name} ${b.gsm} · ${c.name} · ${METHODS[s.method].short}`;
    $("#dock-price").textContent = `${peso(e.perShirt)} per shirt · ${e.qty} pcs`;
  };
  render(store.get());
  store.on(render);

  // Shown between the hero and the order form, but not over the studio or pricing (they show the price already).
  const on = { range: false, studio: false, presyo: false };
  const apply = () => {
    const visible = on.range && !on.studio && !on.presyo;
    dock.classList.toggle("is-visible", visible);
    dock.inert = !visible;
  };
  apply();
  ScrollTrigger.create({ trigger: "#tela", start: "top 70%", endTrigger: "#order", end: "top 85%", onToggle: (s) => { on.range = s.isActive; apply(); } });
  ScrollTrigger.create({ trigger: "#studio", start: "top 65%", end: "bottom 35%", onToggle: (s) => { on.studio = s.isActive; apply(); } });
  ScrollTrigger.create({ trigger: "#presyo", start: "top 65%", end: "bottom 35%", onToggle: (s) => { on.presyo = s.isActive; apply(); } });
}
