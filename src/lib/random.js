// Seeded Park-Miller generator, so textures, cracks and torn edges look the same on every load.
export function rng(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
