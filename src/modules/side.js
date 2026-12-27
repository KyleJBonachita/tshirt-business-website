// Two sides of one coin: Wear (the brand, at night) and Print (custom orders, by day).
const PRINT_IDS = new Set(["print", "services", "prices", "preview", "order", "print-faq"]);
const TITLES = {
  wear: "BAID™ · Streetwear from Siquijor × Negros Oriental",
  print: "BAID™ Print · Custom shirts from 1 piece",
};
const THEME = { wear: "#070b14", print: "#ffd23f" };

export const sideOf = (id) => (PRINT_IDS.has(id) ? "print" : "wear");

export function initSides() {
  const html = document.documentElement;
  const panels = { wear: document.getElementById("side-wear"), print: document.getElementById("side-print") };
  const tabs = [...document.querySelectorAll(".switch [role=\"tab\"]")];
  const coins = [...document.querySelectorAll(".coin")];
  const meta = document.querySelector('meta[name="theme-color"]');
  const hero = document.getElementById("top");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setSide(side, { animate = true } = {}) {
    const changed = html.dataset.side !== side;
    html.dataset.side = side;
    panels.wear.hidden = side !== "wear";
    panels.print.hidden = side !== "print";
    tabs.forEach((t) => {
      const on = t.dataset.go === side;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    meta.content = THEME[side];
    document.title = TITLES[side];
    // The coin on the new side starts on the old face, then flips over.
    if (changed && animate && !reduced) {
      coins.forEach((c) => {
        c.classList.remove("is-flipping");
        c.classList.add("is-arriving");
        void c.offsetWidth;
        c.classList.remove("is-arriving");
        c.classList.add("is-flipping");
      });
    }
    if (changed) window.dispatchEvent(new CustomEvent("baid:side", { detail: side }));
  }

  // Switching from deep in the page brings you back up to see the coin flip.
  function flipTo(side) {
    if (window.scrollY > hero.offsetHeight * 0.6) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    setSide(side);
    history.replaceState(null, "", side === "print" ? "#print" : location.pathname + location.search);
  }

  coins.forEach((c) => c.addEventListener("click", () => flipTo(html.dataset.side === "wear" ? "print" : "wear")));
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) return flipTo(go.dataset.go);
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!id || id === "top" || id === "main") return;
    const target = document.getElementById(id);
    if (!target) return;
    const side = sideOf(id);
    if (side !== html.dataset.side) {
      e.preventDefault();
      setSide(side, { animate: false });
      history.pushState(null, "", `#${id}`);
      requestAnimationFrame(() => target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));
    }
  });
  document.querySelector(".switch").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = tabs.find((t) => t.getAttribute("aria-selected") !== "true");
    next.focus();
    flipTo(next.dataset.go);
  });
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (id) setSide(sideOf(id), { animate: false });
  });

  setSide(sideOf(location.hash.slice(1)) === "print" ? "print" : html.dataset.side || "wear", { animate: false });
}
