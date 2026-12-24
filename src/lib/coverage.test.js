import { test } from "node:test";
import assert from "node:assert/strict";
import { lookupArea, suggest, LGUS, normalize } from "./coverage.js";

test("all 17 Metro Manila LGUs are on the map, each on its own hex", () => {
  assert.equal(LGUS.length, 17);
  assert.equal(new Set(LGUS.map((l) => `${l.col},${l.row}`)).size, 17);
});

test("normalize strips accents, punctuation and filler", () => {
  assert.equal(normalize("Las Piñas City, Metro Manila"), "las pinas city");
  assert.equal(normalize("Brgy. Poblacion"), "poblacion");
});

const covered = (q, id) => {
  const r = lookupArea(q);
  assert.equal(r.status, "covered", q);
  assert.equal(r.lgu.id, id, q);
};

test("districts and landmarks resolve to the right city", () => {
  covered("Cubao", "quezon");
  covered("QC", "quezon");
  covered("BGC", "taguig");
  covered("Las Piñas", "laspinas");
  covered("las pinas city", "laspinas");
  covered("Alabang", "muntinlupa");
  covered("Ortigas, Pasig", "pasig");
  covered("Sampaloc, Manila", "manila");
  covered("Kapitolyo", "pasig");
  covered("Greenhills", "sanjuan");
  covered("Mall of Asia", "pasay");
  covered("Ugong, Valenzuela", "valenzuela");
  covered("Santa Ana, Pateros", "pateros");
});

test("a district typed with its city keeps the district name", () => {
  const r = lookupArea("Katipunan, Quezon City");
  assert.equal(r.lgu.id, "quezon");
  assert.equal(r.area, "Katipunan");
  assert.equal(lookupArea("Quezon City").area, null);
});

test("places outside Metro Manila are turned away politely", () => {
  for (const q of ["Antipolo", "Bacoor, Cavite", "Cebu City", "Quezon Province", "Santa Rosa Laguna"]) {
    assert.equal(lookupArea(q).status, "outside", q);
  }
});

test("unknown and empty input", () => {
  assert.equal(lookupArea("Mars").status, "unknown");
  assert.equal(lookupArea(""), null);
  assert.equal(lookupArea("Metro Manila").status, "region");
});

test("suggestions match word prefixes", () => {
  const s = suggest("kat");
  assert.ok(s.some((x) => x.label.startsWith("Katipunan")));
  assert.ok(suggest("mak")[0].label.startsWith("Makati"));
  assert.deepEqual(suggest("x"), []);
});
