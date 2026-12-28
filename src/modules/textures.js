// Tileable surfaces painted once at load (paper grain, sand speckles, water ripples) and exposed as CSS variables.
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function paint(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  // a short blob: URL keeps the custom property tiny (data: URLs make every style change slow)
  const bin = atob(c.toDataURL("image/png").split(",")[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
}

const grain = (g, w, h) => {
  const img = g.createImageData(w, h), r = rng(7);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = r() > 0.5 ? 255 : 0;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = r() * 30;
  }
  g.putImageData(img, 0, 0);
};

const sand = (g, w, h) => {
  const r = rng(11), colors = ["rgba(150,106,52,0.45)", "rgba(255,250,235,0.7)", "rgba(185,138,80,0.4)", "rgba(120,84,40,0.3)"];
  for (let i = 0; i < 900; i++) {
    g.fillStyle = colors[Math.floor(r() * colors.length)];
    g.beginPath();
    g.arc(r() * w, r() * h, 0.5 + r() * 1.3, 0, Math.PI * 2);
    g.fill();
  }
};

const water = (g, w, h) => {
  const r = rng(23);
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = r() * h, len = 12 + r() * 24;
    g.strokeStyle = `rgba(255,255,255,${0.1 + r() * 0.16})`;
    g.lineWidth = 1.6 + r() * 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    g.stroke();
  }
};

export function initTextures() {
  const root = document.documentElement;
  const set = () => {
    root.style.setProperty("--tex-grain", `url(${paint(220, 220, grain)})`);
    root.style.setProperty("--tex-sand", `url(${paint(300, 300, sand)})`);
    root.style.setProperty("--tex-water", `url(${paint(420, 220, water)})`);
    root.classList.add("has-textures");
  };
  // paint after the first frame so the hero shows up first
  requestAnimationFrame(() => requestAnimationFrame(set));
}
