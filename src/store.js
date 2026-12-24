// Tiny shared store: the shirt section, studio, pricing, order form and dock all read the same picks.
const state = { blank: "sakto", color: "itim", method: "dtf", qty: 24, locations: ["front"], inks: 2, rush: false };
const subs = new Set();
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

export const store = {
  get: () => state,
  set(patch, source) {
    const changed = {};
    for (const k of Object.keys(patch)) if (!same(state[k], patch[k])) changed[k] = state[k] = patch[k];
    if (Object.keys(changed).length) subs.forEach((fn) => fn(state, changed, source));
  },
  on(fn) {
    subs.add(fn);
    return () => subs.delete(fn);
  },
};
