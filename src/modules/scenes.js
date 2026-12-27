// Lookbook film strip, split-flap line names, the B·A·I·D acronym, and the coin to BAID Print.
import { DROP } from "../data/drops.js";
import { gsap, reduced, WIDE } from "./motion.js";

const FRAMES = [
  ["hero-island-of-fire", 2400, 1350, "core-t-v1"],
  ["likha-t-v1", 1080, 1350, "likha-t-v1"],
  ["likha-t-v2", 1080, 1350, "likha-t-v2"],
  ["one-ring-beach", 2400, 1350, "likha-t-v3"],
  ["likha-t-v3", 1080, 1350, "likha-t-v3"],
  ["likha-t-v4", 1080, 1350, "likha-t-v4"],
  ["siquijor-sunset", 1200, 1000, null],
];

export function initFilm() {
  const strip = document.getElementById("film");
  const byId = Object.fromEntries(DROP.products.map((p) => [p.id, p]));
  strip.innerHTML = FRAMES.map(([img, w, h, id], i) => {
    const p = id && byId[id];
    return `<figure class="frame"><img src="/img/look/${img}.webp" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${p ? p.alt : "Sunset over the sea at a Siquijor beach, framed by coconut palms"}" />
      <figcaption><b>▸ ${String(i + 1).padStart(2, "0")}A</b> ${p ? p.code + " · " + p.place : "Siquijor at sunset"}</figcaption></figure>`;
  }).join("");

  const mm = gsap.matchMedia();
  mm.add(`${WIDE} and (prefers-reduced-motion: no-preference)`, () => {
    const dist = () => Math.max(0, strip.scrollWidth - window.innerWidth + 40);
    gsap.to(strip, {
      x: () => -dist(),
      ease: "none",
      scrollTrigger: { trigger: "#lookbook", pin: ".film__pin", start: "top top", end: () => "+=" + dist(), scrub: 0.6, invalidateOnRefresh: true },
    });
  });
}

const LINES = [
  { a: "LIKHA", b: "HIMO", en: "to create", status: `Out now · <a href="#shop">4 tees</a>`, desc: "For makers: anyone building something from scratch, whether it's a first app, a first painting or a first sari-sari store.", on: true },
  { a: "SURI", b: "SUSI", en: "to examine", status: "Next", desc: "For the curious and the careful: people who ask questions, check the details and test it twice before they call it done." },
  { a: "LUTAS", b: "SULBAD", en: "to solve", status: "Later", desc: "For problem solvers: fixers, debuggers and anyone who stays up until it finally works." },
];

export function initFlaps() {
  const host = document.getElementById("flaps");
  host.innerHTML = LINES.map((l, i) => {
    const n = Math.max(l.a.length, l.b.length);
    const tiles = Array.from({ length: n }, (_, k) => `<span${l.a[k] ? "" : ' class="is-blank"'}>${l.a[k] || "·"}</span>`).join("");
    return `<li class="${l.on ? "is-out" : ""}">
      <button class="flap" type="button" data-i="${i}" aria-label="${l.a}, Tagalog. In Bisaya: ${l.b}. Means ${l.en}." aria-pressed="false">${tiles}</button>
      <div class="flaps__meta"><p class="flaps__lang"><span data-lang>Tagalog</span> · ${l.en}</p><p>${l.desc}</p></div>
      <p class="flaps__status">${l.status}</p>
    </li>`;
  }).join("");

  const flip = (btn, toB) => {
    const l = LINES[+btn.dataset.i];
    const word = toB ? l.b : l.a;
    btn.dataset.state = toB ? "b" : "a";
    btn.setAttribute("aria-pressed", toB);
    btn.closest("li").querySelector("[data-lang]").textContent = toB ? "Bisaya" : "Tagalog";
    [...btn.children].forEach((t, k) => {
      const ch = word[k];
      const set = () => {
        t.textContent = ch || "·";
        t.classList.toggle("is-blank", !ch);
      };
      if (reduced) return set();
      setTimeout(() => {
        t.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], { duration: 110, easing: "ease-in" }).onfinish = () => {
          set();
          t.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }], { duration: 150, easing: "ease-out" });
        };
      }, k * 55);
    });
  };
  const fine = window.matchMedia("(hover: hover)").matches;
  host.querySelectorAll(".flap").forEach((b) => {
    b.addEventListener("click", () => !fine && flip(b, b.dataset.state !== "b"));
    if (fine) {
      b.addEventListener("pointerenter", () => flip(b, true));
      b.addEventListener("pointerleave", () => flip(b, false));
    }
  });
  // once, when the board comes into view: flip each word over and back, row by row
  new IntersectionObserver((entries, io) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    host.querySelectorAll(".flap").forEach((b, i) => {
      setTimeout(() => flip(b, true), 300 + i * 450);
      setTimeout(() => flip(b, false), 2100 + i * 450);
    });
  }, { threshold: 0.4 }).observe(host);
}

export function initOrigin() {
  if (reduced) return;
  gsap.fromTo(".acro span", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1, stagger: 0.14, ease: "power3.out", scrollTrigger: { trigger: ".acro", start: "top 82%" } });
  gsap.fromTo(".acro b", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: "power3.out", scrollTrigger: { trigger: ".acro", start: "top 82%" } });
  gsap.fromTo(".origin__bg", { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".origin", start: "top bottom", end: "bottom top", scrub: true } });
}

// The coin: clicking flips it over to the Print side before the page changes.
export function initCoin() {
  const coin = document.getElementById("coin");
  const go = (e) => {
    if (reduced || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    coin.classList.add("is-flipping");
    setTimeout(() => (window.location.href = "/print/"), 650);
  };
  coin.addEventListener("click", go);
  document.querySelector("[data-flip-link]")?.addEventListener("click", go);
}
