// Small screens: the Menu button opens the nav as a drop-down.
export function initNav() {
  const btn = document.querySelector(".top__menu");
  const nav = document.getElementById("menu");
  const set = (open) => {
    nav.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Close" : "Menu";
  };
  btn.addEventListener("click", () => set(!nav.classList.contains("is-open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && set(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", (m) => m.matches && set(false));
}
