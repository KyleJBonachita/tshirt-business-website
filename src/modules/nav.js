// Header: transparent over the hero, solid after it, tucked away while scrolling down. Menu on small screens.
export function initNav() {
  const nav = document.querySelector("[data-nav]");
  const btn = nav.querySelector(".nav__menu");
  const menu = document.getElementById("menu");
  const set = (open) => {
    menu.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Close" : "Menu";
  };
  btn.addEventListener("click", () => set(!menu.classList.contains("is-open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && set(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      set(false);
      btn.focus();
    }
  });
  window.matchMedia("(min-width: 961px)").addEventListener("change", (m) => m.matches && set(false));

  const hero = document.querySelector(".hero");
  let last = 0;
  const onScroll = () => {
    const y = window.scrollY, past = hero ? y > hero.offsetHeight - 80 : y > 10;
    nav.classList.toggle("is-solid", past || !hero);
    nav.classList.toggle("is-hidden", past && y > last + 4 && !menu.classList.contains("is-open"));
    if (y < last - 4) nav.classList.remove("is-hidden");
    last = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}
