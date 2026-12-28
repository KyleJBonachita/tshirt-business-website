// The hero: one night-to-day on Siquijor. Night (fireflies, the moon with the BAID mark), first light,
// morning (a bangka goes out), then Drop 01 drops onto a clothesline between the palms.
// The scene is drawn in a 1600x900 space (SVG, xMidYMax slice); layout() maps that space onto the screen.
import { gsap, reduced } from "./motion.js";
import { DROP } from "../data/drops.js";

const NIGHT = {
  "--sky-top": "#06182a", "--sky-mid": "#0c2a44", "--sky-bot": "#1f4466",
  "--sea-a": "#123a5e", "--sea-b": "#071a2b", "--land-far": "#1b3150", "--land-near": "#132541",
  "--sand-a": "#4a4a5a", "--sand-b": "#2e2e3c", "--trunk": "#231f2a", "--frond": "#0f2c29", "--nut": "#1c2624",
  "--stars": 1, "--moon": 1, "--flies": 1, "--sun-lift": -0.25, "--sunlit": 0, "--cloud": 0.12, "--boat": 0.75,
};
const DAWN = {
  "--sky-top": "#2d3f72", "--sky-mid": "#e0775c", "--sky-bot": "#ffc27a",
  "--sea-a": "#4a5f8f", "--sea-b": "#22325a", "--land-far": "#5b4a6e", "--land-near": "#3d3554",
  "--sand-a": "#c99f86", "--sand-b": "#8f6d63", "--trunk": "#4a3528", "--frond": "#2c3b2e", "--nut": "#3b2f22",
  "--stars": 0.2, "--moon": 0.2, "--flies": 0.25, "--sun-lift": 0.1, "--sunlit": 0.85, "--cloud": 0.55, "--boat": 1,
};
const MORNING = {
  "--sky-top": "#4fb0e6", "--sky-mid": "#8fd0f0", "--sky-bot": "#d9f1fb",
  "--sea-a": "#1d86c4", "--sea-b": "#0d5a8c", "--land-far": "#7fa3c6", "--land-near": "#4f8a74",
  "--sand-a": "#f3e2c0", "--sand-b": "#e2c28f", "--trunk": "#8a6340", "--frond": "#23774a", "--nut": "#6b4a22",
  "--stars": 0, "--moon": 0, "--flies": 0, "--sun-lift": 0.62, "--sunlit": 1, "--cloud": 1, "--boat": 1,
};
const AT = [0, 3.4, 6.8, 10]; // beat start times (s)
const FLIES = [[300, 400], [250, 470], [360, 450], [410, 520], [200, 540], [330, 560], [460, 470], [150, 480], [520, 600], [270, 610], [380, 640], [120, 600], [1260, 520], [1360, 470], [1420, 560], [1300, 600]];

export function initHero() {
  const hero = document.querySelector(".hero");
  const scene = hero.querySelector("[data-scene]");
  const line = scene.querySelector("[data-line]");
  const steps = [...hero.querySelectorAll(".story__step")];
  const chips = [...hero.querySelectorAll("[data-chip]")];

  // the clothesline: the four tees, flat, pegged by the shoulders
  scene.querySelector("[data-line-tees]").innerHTML = DROP.products
    .map((p, i) => `<figure class="hang" style="--d:${3.6 + i * 0.5}s;--delay:${-i * 0.9}s;--sag:${[2, 26, 26, 2][i]}"><img src="/img/${DROP.id}/${p.id}-gabii-back.webp" width="800" height="800" alt="" decoding="async" /></figure>`)
    .join("");
  // fireflies around the palms, stars across the sky
  const flyHost = scene.querySelector("[data-flies]");
  const flies = FLIES.map(([x, y], i) => {
    const el = document.createElement("i");
    el.className = "fly";
    el.style.cssText = `--d:${2.4 + (i % 5) * 0.7}s;--delay:${-(i * 0.37) % 3}s;--dx:${(i % 3) * 5 - 5}px;--dy:${-6 - (i % 4) * 3}px`;
    flyHost.append(el);
    return { el, x, y };
  });
  const stars = scene.querySelector("[data-stars]");

  function layout() {
    const W = scene.clientWidth, H = scene.clientHeight;
    const s = Math.max(W / 1600, H / 900), ox = (W - 1600 * s) / 2, oy = H - 900 * s;
    const map = (x, y) => [ox + x * s, oy + y * s];
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    scene.style.setProperty("--horizon", map(0, 640)[1] + "px");
    scene.style.setProperty("--sun-x", clamp(map(1080, 0)[0], W * 0.3, W * 0.78) + "px");
    scene.style.setProperty("--moon-x", clamp(map(1250, 0)[0], W * 0.3, W * 0.86) + "px");
    const [lx, ly] = map(262, 488), [rx] = map(1350, 496);
    const wide = lx > 0 && rx < W;
    Object.assign(line.style, wide
      ? { left: lx + "px", width: rx - lx + "px", right: "auto", top: ly + "px" }
      : { left: "3%", width: "94%", right: "auto", top: Math.max(H * 0.17, 90) + "px" });
    for (const f of flies) {
      const [x, y] = map(f.x, f.y);
      f.el.style.left = x + "px";
      f.el.style.top = y + "px";
    }
    let r = 5, sh = "";
    const horizon = map(0, 640)[1];
    for (let i = 0; i < 90; i++) {
      r = (r * 16807) % 2147483647;
      const x = (r % 10000) / 10000 * W;
      r = (r * 16807) % 2147483647;
      const y = (r % 10000) / 10000 * horizon * 0.85;
      sh += `${i ? "," : ""}${x.toFixed(0)}px ${y.toFixed(0)}px 0 ${i % 7 ? 0 : 1}px rgb(255 250 230 / ${0.4 + (i % 5) * 0.12})`;
    }
    stars.style.boxShadow = sh;
  }
  layout();
  new ResizeObserver(layout).observe(scene);

  const show = (i) => {
    steps.forEach((st, k) => st.classList.toggle("is-on", k === i));
    chips.forEach((c, k) => c.classList.toggle("is-on", k === i));
  };

  gsap.set(scene, { ...NIGHT, "--boat-x": -18, "--line-y": -70, "--line-o": 0 });
  const tl = gsap.timeline({ paused: true, defaults: { ease: "sine.inOut" } });
  tl.addLabel("b0", AT[0]).addLabel("b1", AT[1]).addLabel("b2", AT[2]).addLabel("b3", AT[3])
    .to(scene, { ...DAWN, duration: 2.6 }, AT[1] - 1)
    .to(scene, { ...MORNING, duration: 2.6 }, AT[2] - 1)
    .fromTo(scene, { "--boat-x": -18 }, { "--boat-x": 70, duration: AT[3] - AT[1] + 2, ease: "none" }, AT[1])
    .to(scene, { "--sun-lift": 0.82, duration: 2.4 }, AT[3] - 0.6)
    .fromTo(scene, { "--line-y": -70, "--line-o": 0 }, { "--line-y": 0, duration: 1.3, ease: "back.out(1.4)" }, AT[3] - 0.3)
    .to(scene, { "--line-o": 1, duration: 0.25, ease: "none" }, AT[3] - 0.3)
    .to({}, { duration: 1.2 });
  const total = tl.duration();
  tl.eventCallback("onUpdate", () => {
    const t = tl.time();
    const i = t >= AT[3] - 0.3 ? 3 : t >= AT[2] - 0.4 ? 2 : t >= AT[1] - 0.4 ? 1 : 0;
    show(i);
    chips.forEach((c, k) => {
      const a = AT[k], b = k < 3 ? AT[k + 1] : total;
      c.style.setProperty("--fill", Math.min(1, Math.max(0, (t - a) / (b - a))).toFixed(3));
    });
  });

  const finish = () => {
    tl.progress(1).pause();
    show(3);
  };
  if (reduced) return finish();

  chips.forEach((c, k) => c.addEventListener("click", () => (k === 3 ? finish() : tl.play(AT[k]))));
  hero.querySelector("[data-skip]").addEventListener("click", finish);
  // start once the clothesline tees are ready, and pause while the hero is off screen
  const start = () => tl.play();
  Promise.all([...line.querySelectorAll("img")].map((im) => im.decode?.().catch(() => {}))).then(() => setTimeout(start, 500));
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) tl.pause();
    else if (tl.progress() > 0 && tl.progress() < 1) tl.play();
  }).observe(hero);
}
