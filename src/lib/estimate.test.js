import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate, tierFor, peso } from "./estimate.js";

test("tiers by quantity", () => {
  assert.equal(tierFor(1).price, 350);
  assert.equal(tierFor(5).price, 350);
  assert.equal(tierFor(6).price, 320);
  assert.equal(tierFor(20).price, 290);
  assert.equal(tierFor(500).price, 260);
});

test("one plain shirt", () => {
  const e = estimate(1);
  assert.equal(e.unit, 350);
  assert.equal(e.total, 350);
});

test("add-ons: back print, bigger prints on both sides, names", () => {
  const e = estimate(12, { back: true, big: true, names: true });
  assert.equal(e.unit, 320 + 100 + 60 * 2 + 40);
  assert.equal(e.total, e.unit * 12);
});

test("rush adds 20%", () => {
  const e = estimate(10, { rush: true });
  assert.equal(e.rushFee, Math.round(320 * 10 * 0.2));
  assert.equal(e.total, 320 * 10 + e.rushFee);
});

test("bad quantities are clamped", () => {
  assert.equal(estimate(0).qty, 1);
  assert.equal(estimate("abc").qty, 1);
  assert.equal(estimate(99999).qty, 5000);
});

test("peso format", () => assert.equal(peso(3840), "₱3,840"));
