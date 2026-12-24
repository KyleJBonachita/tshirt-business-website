// Header turns solid once you scroll; the menu sheet takes over on small screens.
export function initNav() {
  const top = document.querySelector("[data-top]");
  const btn = document.querySelector(".top__menu");
  const sheet = document.getElementById("sheet");
  const solid = () => top.classList.toggle("is-solid", window.scrollY > 24 || !sheet.hidden);
  window.addEventListener("scroll", solid, { passive: true });
  solid();
  const set = (open) => {
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    sheet.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    solid();
  };
  btn.addEventListener("click", () => set(sheet.hidden));
  sheet.addEventListener("click", (e) => e.target.closest("a") && set(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !sheet.hidden) {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia("(min-width: 981px)").addEventListener("change", (m) => m.matches && set(false));
}
