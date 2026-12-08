import { test } from "node:test";
import assert from "node:assert/strict";
import rule, { coloredGrassFor, colorOfEntry, isGrass } from "./532.ts";

const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const red = { id: "T5", kind: "tile", name: "Red Grass", madeBy: "W28", attrs: {} };

test("532.1: Grass (T1) and the colored Grass W28 makes are Grass; other tiles are not", () => {
  const catalog = [grass, water, red];
  assert.equal(isGrass(catalog, "T1"), true);
  assert.equal(isGrass(catalog, "T5"), true);
  assert.equal(isGrass(catalog, "T3"), false);
  assert.equal(isGrass(catalog, undefined), false);
});

test("532.2: the colored Grass of a red player is Red Grass, and of a blue player none", () => {
  const catalog = [grass, red];
  assert.equal(colorOfEntry(red), "red");
  assert.equal(coloredGrassFor(catalog, "red"), "T5");
  assert.equal(coloredGrassFor(catalog, "Red"), "T5");
  assert.equal(coloredGrassFor(catalog, "blue"), null);
  assert.equal(coloredGrassFor(catalog, undefined), null);
});

test("703.4: while W28's entry is not in the catalog, nothing is colored Grass", () => {
  const catalog = [grass, water];
  assert.equal(isGrass(catalog, "T5"), false);
  assert.equal(isGrass(catalog, "T1"), true);
  assert.equal(coloredGrassFor(catalog, "red"), null);
});

test("532: the rule has no hook of its own: it changes nothing on the board", () => {
  assert.equal(rule.rule, 532);
  assert.equal((rule as any).night, undefined);
  assert.equal((rule as any).afterAction, undefined);
});
