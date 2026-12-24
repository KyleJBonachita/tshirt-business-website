import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate, tierFor, addWorkingDays, peso } from "./pricing.js";

test("tiers step down at 12, 24, 50 and 100 pieces", () => {
  assert.equal(tierFor(1).off, 0);
  assert.equal(tierFor(11).off, 0);
  assert.equal(tierFor(12).off, 0.08);
  assert.equal(tierFor(24).off, 0.15);
  assert.equal(tierFor(99).off, 0.22);
  assert.equal(tierFor(100).off, 0.3);
});

test("single DTF shirt pays blank + print + delivery", () => {
  const e = estimate({ blank: "sakto", method: "dtf", qty: 1, locations: ["front"] });
  assert.equal(e.unit, 340 + 140);
  assert.equal(e.delivery, 150);
  assert.equal(e.total, 480 + 150);
  assert.equal(e.belowMin, false);
});

test("screen print charges a screen per ink per location, plus underbase on dark shirts", () => {
  const light = estimate({ blank: "gaan", method: "screen", qty: 24, inks: 2, locations: ["front"] });
  assert.equal(light.setup, 2 * 450);
  assert.equal(light.printUnit, 2 * 28);
  const dark = estimate({ blank: "gaan", method: "screen", qty: 24, inks: 2, dark: true, locations: ["front", "back"] });
  assert.equal(dark.setup, 3 * 450 * 2);
  assert.equal(dark.delivery, 0);
});

test("screen print below 24 pieces is flagged", () => {
  assert.equal(estimate({ method: "screen", qty: 10 }).belowMin, true);
  assert.equal(estimate({ method: "screen", qty: 24 }).belowMin, false);
});

test("bigger runs are cheaper per shirt", () => {
  const a = estimate({ qty: 12 }).perShirt;
  const b = estimate({ qty: 50 }).perShirt;
  const c = estimate({ qty: 200 }).perShirt;
  assert.ok(a > b && b > c);
});

test("rush adds 20% and shortens turnaround", () => {
  const base = estimate({ qty: 30 });
  const rush = estimate({ qty: 30, rush: true });
  assert.equal(rush.rushFee, Math.round((base.subtotal - base.discount + base.setup) * 0.2));
  assert.deepEqual(rush.days, [1, 2]);
});

test("DTG on dark shirts adds a white underbase per location", () => {
  const light = estimate({ method: "dtg", qty: 5, locations: ["front"] });
  const dark = estimate({ method: "dtg", qty: 5, locations: ["front"], dark: true });
  assert.equal(dark.printUnit - light.printUnit, 60);
});

test("working days skip Sundays", () => {
  const sat = new Date(2026, 11, 26); // Saturday
  assert.equal(addWorkingDays(1, sat).getDay(), 1); // Monday
  assert.equal(addWorkingDays(6, new Date(2026, 11, 21)).getDate(), 28); // Mon + 6 working days = next Mon
});

test("peso formatting", () => {
  assert.equal(peso(12345.4), "₱12,345");
});
