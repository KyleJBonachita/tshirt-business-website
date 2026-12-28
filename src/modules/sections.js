// The line cards (Tagalog on the front, the Bisaya twin on the back), the lookbook polaroids,
// fireflies in the footer, and the scroll reveals.
import { DROP } from "../data/drops.js";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LINES = [
  { a: "LIKHA", b: "HIMO", en: "to create", c: "var(--spark)", status: "Out now · 3 tees", text: "For makers: anyone building something from scratch, whether it's a first app, a first painting or a first sari-sari store. The oath: himo-a una, ayoha unya." },
  { a: "SURI", b: "SUSI", en: "to examine", c: "var(--sea)", status: "Next", text: "For the curious and the careful: people who ask questions, check the details and test it twice before they call it done." },
  { a: "LUTAS", b: "SULBAD", en: "to solve", c: "var(--coconut)", status: "Later", text: "For problem solvers: fixers, debuggers and anyone who stays up until it finally works." },
];

export function initLines() {
  const host = document.getElementById("line-cards");
  host.innerHTML = LINES.map((l) => `<li class="lcard reveal" style="--c:${l.c}">
    <button type="button" aria-pressed="false" aria-label="${l.a}, Tagalog for ${l.en}. In Bisaya: ${l.b}. ${l.status}.">
      <span class="lcard__in">
        <span class="lcard__face"><span class="lcard__lang">Tagalog</span><span class="lcard__status">${l.status}</span><span class="lcard__word">${l.a}</span><span class="lcard__mean">${l.en}</span></span>
        <span class="lcard__face lcard__face--back"><span class="lcard__lang">Bisaya</span><span class="lcard__word">${l.b}</span><p>${l.text}</p></span>
      </span>
    </button>
  </li>`).join("");
  host.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  });
}

export function initLookbook() {
  const host = document.getElementById("polaroids");
  const shots = DROP.products.flatMap((p, i) => [
    { src: `/img/look/${p.id}-back.webp`, p, side: "back", r: [-4, 3, -2, 4][i] },
    { src: `/img/look/${p.id}-front.webp`, p, side: "front", r: [3, -3, 4, -2][i] },
  ]);
  host.innerHTML = shots.map((s, i) => `<figure class="polaroid reveal" style="--r:${s.r}deg;--tr:${i % 2 ? -4 : 3}deg">
    <a href="#${s.p.id}"><img src="${s.src}" width="1080" height="1350" loading="lazy" decoding="async" alt="${s.p.title} tee from the ${s.side}, ${s.p.place}" /></a>
    <figcaption><span>${s.p.code}</span>${s.p.place}</figcaption>
  </figure>`).join("");
}

export function initFlies() {
  const host = document.querySelector(".foot__flies");
  if (!host || reduced) return;
  for (let i = 0; i < 22; i++) {
    const f = document.createElement("i");
    f.className = "fly";
    f.style.cssText = `left:${(i * 37) % 100}%;top:${(i * 53) % 90}%;--d:${2.6 + (i % 5) * 0.6}s;--delay:${-(i * 0.43) % 3}s;--dx:${(i % 3) * 6 - 6}px;--dy:${-6 - (i % 4) * 4}px`;
    host.append(f);
  }
}

export function initReveals() {
  const els = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) return els.forEach((el) => el.classList.add("is-in"));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = Math.min(0.4, sibs.indexOf(el) * 0.08) + "s";
      el.classList.add("is-in");
      io.unobserve(el);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => io.observe(el));
}
