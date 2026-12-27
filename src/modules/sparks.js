// Sparks: a small orange burst wherever you click, and a trail over the big BAID in the footer.
import { reduced } from "./motion.js";

export function burst(x, y, n = 7, spread = 1) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "spark-bit";
    const a = (-150 + Math.random() * 120) * (Math.PI / 180);
    const d = (30 + Math.random() * 60) * spread;
    const rot = (a * 180) / Math.PI + 90;
    s.style.left = x + "px";
    s.style.top = y + "px";
    document.body.append(s);
    s.animate(
      [
        { transform: `translate(-50%, -50%) rotate(${rot}deg) scaleY(0.4)`, opacity: 1 },
        { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 18}px)) rotate(${rot}deg) scaleY(1)`, opacity: 0 },
      ],
      { duration: 420 + Math.random() * 260, easing: "cubic-bezier(.2,.7,.3,1)" }
    ).onfinish = () => s.remove();
  }
}

export function initSparks() {
  if (reduced) return;
  document.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("input, select, textarea, dialog, canvas")) return;
    burst(e.clientX, e.clientY, 6);
  });
  const big = document.getElementById("foot-big");
  let last = 0;
  big?.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - last < 45) return;
    last = now;
    burst(e.clientX, e.clientY, 2, 0.7);
  });
}
