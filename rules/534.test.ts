import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { tilesScore } from "./534.ts";

const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const red = { id: "T5", kind: "tile", name: "Red Grass", madeBy: "W28", attrs: {} };

const player = (ref: string, color: string) => ({ ref, color, x: 0, y: 0, z: 0, state: "living", hearts: 3, deadDay: null, items: {} });
const tiles = [
  { x: 10, y: 10, z: 0, entry: "T5" },
  { x: 11, y: 10, z: 0, entry: "T5" },
  { x: 12, y: 10, z: 1, entry: "T5" },
  { x: 13, y: 10, z: 0, entry: "T1" },
];

test("534.1, 534.2: a red player's tiles score counts the Red Grass tiles on every level", () => {
  const ctx = makeCtx({ day: 14, catalog: [grass, red], tiles, players: [player("a", "red")] });
  assert.equal(tilesScore(ctx, ctx.players[0]), 3);
});

test("534.2: a player whose color has no colored Grass scores 0", () => {
  const ctx = makeCtx({ day: 14, catalog: [grass, red], tiles, players: [player("b", "blue")] });
  assert.equal(tilesScore(ctx, ctx.players[0]), 0);
});

test("703.4: while W28's entry is not in the catalog, every tiles score is 0", () => {
  const ctx = makeCtx({ day: 14, catalog: [grass], tiles, players: [player("a", "red")] });
  assert.equal(tilesScore(ctx, ctx.players[0]), 0);
});

test("534.1 changes nothing else, and nothing shows it yet: the rule has no hook", () => {
  assert.equal(rule.rule, 534);
  for (const hook of ["night", "afterAction", "sitePanels", "avatarMarks"]) assert.equal((rule as any)[hook], undefined, hook);
});
