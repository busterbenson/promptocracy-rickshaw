import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { tilesToColor } from "./533.ts";

const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const red = { id: "T5", kind: "tile", name: "Red Grass", madeBy: "W28", attrs: {} };

const player = (ref: string, color: string, x = 0, y = 0) => ({ ref, color, x, y, z: 0, state: "living", hearts: 3, deadDay: null, items: {} });
const tiles = [
  { x: 10, y: 10, z: 0, entry: "T1" },
  { x: 11, y: 10, z: 0, entry: "T5" },
  { x: 12, y: 10, z: 0, entry: "T3" },
];
const ctxOf = (o: any) => makeCtx({ day: 14, catalog: [grass, water, red], tiles, players: [player("a", "red"), player("b", "blue")], leftToday: [], ...o });

test("533.1, 533.2: a red player's left Grass or colored Grass tile is the one to become Red Grass; Water is not", () => {
  const ctx = ctxOf({ leftToday: [{ x: 10, y: 10, z: 0, player: "a" }, { x: 11, y: 10, z: 0, player: "a" }, { x: 12, y: 10, z: 0, player: "a" }] });
  assert.deepEqual(tilesToColor(ctx), [{ x: 10, y: 10, z: 0, entry: "T5" }, { x: 11, y: 10, z: 0, entry: "T5" }]);
});

test("533.2: a player whose color has no colored Grass colors nothing", () => {
  const ctx = ctxOf({ leftToday: [{ x: 10, y: 10, z: 0, player: "b" }] });
  assert.deepEqual(tilesToColor(ctx), []);
});

test("703.4: while W28's entry is not in the catalog, no tile is to be colored", () => {
  const ctx = ctxOf({ catalog: [grass, water], leftToday: [{ x: 10, y: 10, z: 0, player: "a" }] });
  assert.deepEqual(tilesToColor(ctx), []);
});

test("533.1: the night retiles each tile a player left to that player's colored Grass, and leaves a tile that already is that Grass alone", () => {
  const ctx = ctxOf({ leftToday: [{ x: 10, y: 10, z: 0, player: "a" }, { x: 11, y: 10, z: 0, player: "a" }, { x: 12, y: 10, z: 0, player: "a" }] });
  const out = rule.night!(ctx, { applied: [] }) as any[];
  assert.deepEqual(out, [effects.retile({ x: 10, y: 10, z: 0 }, "T5")]);   // (11,10) is Red Grass already; (12,10) is Water
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("533.1: with nobody leaving a tile, or only a player whose color has no colored Grass, the night retiles nothing", () => {
  assert.deepEqual(rule.night!(ctxOf({ leftToday: [] }), { applied: [] }), []);
  assert.deepEqual(rule.night!(ctxOf({ leftToday: [{ x: 10, y: 10, z: 0, player: "b" }] }), { applied: [] }), []);
});

const teal = { id: "T6", kind: "tile", name: "Teal Grass", madeBy: "W28", attrs: {} };
const cobalt = { id: "T7", kind: "tile", name: "Cobalt Grass", madeBy: "W28", attrs: {} };
const palette = [grass, water, red, teal, cobalt];

test("533.1, 533.2: with a colored Grass for several colors, a teal player's left Grass becomes Teal Grass and a cobalt player's Cobalt Grass", () => {
  const ctx = ctxOf({ catalog: palette, players: [player("a", "teal"), player("b", "cobalt")],
    leftToday: [{ x: 10, y: 10, z: 0, player: "a" }, { x: 11, y: 10, z: 0, player: "b" }, { x: 12, y: 10, z: 0, player: "a" }] });
  assert.deepEqual(tilesToColor(ctx), [{ x: 10, y: 10, z: 0, entry: "T6" }, { x: 11, y: 10, z: 0, entry: "T7" }]);   // Water (12,10) stays
  const out = rule.night!(ctx, { applied: [] }) as any[];
  assert.deepEqual(out, [effects.retile({ x: 10, y: 10, z: 0 }, "T6"), effects.retile({ x: 11, y: 10, z: 0 }, "T7")]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("533.1: a tile that already is the player's colored Grass is left alone when other colors exist too; a color with no entry colors nothing", () => {
  const ctx = ctxOf({ catalog: palette, tiles: [{ x: 10, y: 10, z: 0, entry: "T6" }, { x: 11, y: 10, z: 0, entry: "T1" }], players: [player("a", "teal"), player("b", "mauve")],
    leftToday: [{ x: 10, y: 10, z: 0, player: "a" }, { x: 11, y: 10, z: 0, player: "b" }] });
  assert.deepEqual(rule.night!(ctx, { applied: [] }), []);
});

test("533.1: a tile in another color's Grass is Grass, so the next player to leave it recolors it", () => {
  const ctx = ctxOf({ catalog: palette, tiles: [{ x: 10, y: 10, z: 0, entry: "T6" }], players: [player("b", "cobalt")], leftToday: [{ x: 10, y: 10, z: 0, player: "b" }] });
  assert.deepEqual(rule.night!(ctx, { applied: [] }), [effects.retile({ x: 10, y: 10, z: 0 }, "T7")]);
});
