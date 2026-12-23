import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./535.ts";

// The default board is the 8x8 island, columns x -4..3 and rows y -4..3, on level 0.
const flashlight = { id: "I10", kind: "item", name: "Flashlight", madeBy: "W16", attrs: {} };

const run = (o: any = {}) => {
  const ctx = makeCtx({
    day: 15,
    catalog: o.catalog ?? [],
    players: o.players ?? [{ ref: "a", x: 2, y: 0, z: 0, state: o.state ?? "living", items: o.items ?? {} }],
    today: { gives: [], pickups: [], moves: o.moves ?? [], strikes: [] },
  });
  return rule.afterAction!(ctx, { ref: "a" } as any, { kind: o.kind ?? "move", to: o.to ?? { x: 3, y: 0, z: 0 } } as any) as any[];
};

test("535.1: a living player's move that charts a tile uncharted before it gives 40 points (P137)", () => {
  const out = run();
  assert.equal(out.length, 1);
  assert.equal(validateEffect(out[0]), null);
  assert.deepEqual(out[0], { type: "points", player: "a", delta: 40, reason: "charted new tiles" });
});

test("535.1: a move that charts nothing new gives nothing", () => {
  assert.deepEqual(run({ players: [{ ref: "a", x: 1, y: 0, z: 0, state: "living", items: {} }], to: { x: 0, y: 0, z: 0 } }), []);
});

test("535.1: only a living player: a Ghost charting new tiles gets nothing", () => {
  assert.deepEqual(run({ state: "ghost", players: [{ ref: "a", x: 2, y: 0, z: 0, state: "ghost", deadDay: 1, hearts: 0, items: {} }] }), []);
});

test("535.2: once a day: after an earlier own move today, a charting move gives nothing; another player's moves don't count", () => {
  assert.deepEqual(run({ moves: [{ player: "a", from: { x: 1, y: 0, z: 0 } }] }), []);
  const out = run({ moves: [{ player: "b", from: { x: -3, y: 0, z: 0 } }] });
  assert.deepEqual(out, [{ type: "points", player: "a", delta: 40, reason: "charted new tiles" }]);
});

test("535.2: the Flashlight's wider square counts for its holder", () => {
  const at = { players: [{ ref: "a", x: 0, y: 0, z: 0, state: "living", items: { I10: 1 } }], to: { x: 1, y: 0, z: 0 } };
  // The 5x5 shape around (1, 0) is all island; the 7x7 square reaches x = 4, off the island.
  assert.deepEqual(run({ ...at, catalog: [] }), [], "no Flashlight in the catalog: nothing new");
  assert.deepEqual(run({ ...at, catalog: [flashlight], players: [{ ref: "a", x: 0, y: 0, z: 0, state: "living", items: {} }] }), [], "not holding it: nothing new");
  const out = run({ ...at, catalog: [flashlight] });
  assert.equal(validateEffect(out[0]), null);
  assert.deepEqual(out, [{ type: "points", player: "a", delta: 40, reason: "charted new tiles" }]);
});

test("535: other actions give nothing", () => {
  assert.deepEqual(run({ kind: "give_creature" }), []);
});
