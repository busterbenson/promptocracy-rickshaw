import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./526.ts";

const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const hill = { id: "T4", kind: "tile", name: "Grassy Hill", madeBy: "W23", attrs: {} };

const player = { ref: "a", x: 20, y: 20, z: 0, state: "living", hearts: 3, items: {} };
const tiles = [
  { x: 20, y: 20, z: 0, entry: "T3" },
  { x: 21, y: 20, z: 0, entry: "T4" },
  { x: 22, y: 20, z: 0, entry: "T4" },
  { x: 20, y: 21, z: 0, entry: "T1" },
];
const ask = (o: any, to: any) =>
  rule.actionAllowed!(makeCtx({ day: 13, catalog: [grass, water, hill], players: [player], tiles, ...o }) as any, { ref: "a" } as any, { kind: "move", to } as any);

test("526.1, 526.2: a move onto a Grassy Hill is allowed, since every hill counts as 1 high and is never more than 1 above the tile you move from", () => {
  assert.equal(ask({}, { x: 21, y: 20, z: 0 }), null, "one step from flat ground onto a hill");
  assert.equal(ask({}, { x: 22, y: 20, z: 0 }), null, "two steps from flat ground onto a hill");
  assert.equal(ask({ players: [{ ...player, x: 21, y: 20 }] }, { x: 22, y: 20, z: 0 }), null, "from one hill to the next");
});

test("526.1: a move onto a tile that is not hilly is not this rule's to refuse", () => {
  assert.equal(ask({}, { x: 20, y: 21, z: 0 }), null);
});

test("526: with the Grassy Hill (W23) absent from the catalog, the rule does nothing (703.4)", () => {
  assert.equal(ask({ catalog: [grass, water] }, { x: 21, y: 20, z: 0 }), null);
});

test("526: nothing for other actions", () => {
  const ctx = makeCtx({ day: 13, catalog: [grass, water, hill], players: [player], tiles });
  assert.equal(rule.actionAllowed!(ctx as any, { ref: "a" } as any, { kind: "propose" } as any), null);
});
