import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./621.ts";

const charlie = { id: "C14", kind: "creature", name: "Charlie", madeBy: "W3", attrs: {} };
const fur = { id: "I11", kind: "item", name: "Charlie's Snowy Fur", madeBy: "W21", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const catalog = [charlie, fur, blob];
const at = (x: number, y: number, entry = "C14", id = 1, z = 0) => ({ id, entry, x, y, z, hearts: 3, resting: false, items: {} });

// Charlie stands at 10, 0. By default the player started at 6, 0 (4 steps away) and moves to 9, 0 (next to him).
const run = (o: any = {}) => {
  const ctx = makeCtx({
    day: 12,
    catalog: o.catalog ?? catalog,
    creatures: o.creatures ?? [at(10, 0)],
    players: o.players ?? [{ ref: "a", x: 9, y: 0, z: 0, state: o.state ?? "living" }],
    today: { gives: [], pickups: o.pickups ?? [], moves: o.moves ?? [] },
    leftToday: o.leftToday ?? [{ x: 6, y: 0, z: 0, player: "a" }],
  });
  return rule.afterAction!(ctx, { ref: "a" } as any, { kind: o.kind ?? "move", to: o.to ?? { x: 9, y: 0, z: 0 }, ...(o.from ? { from: o.from } : {}) } as any) as any[];
};
const isFur = (out: any[], ref = "a", id = "I11") => {
  assert.equal(out.length, 1);
  const e = out[0];
  assert.equal(validateEffect(e), null);
  assert.equal(e.type, "grant");
  assert.equal(e.player, ref);
  assert.equal(e.entry, id);
  assert.equal(e.count ?? 1, 1);
  assert.equal(e.once, undefined);
};

test("621.1: a living player who started within 5 steps of Charlie and moves next to him gets 1 Charlie's Snowy Fur", () => {
  isFur(run());
});
test("621.1: next to includes diagonals, and exactly 5 steps away still counts as within 5", () => {
  isFur(run({ to: { x: 9, y: 1, z: 0 }, players: [{ ref: "a", x: 9, y: 1, z: 0 }] }));
  isFur(run({ leftToday: [{ x: 5, y: 3, z: 0, player: "a" }] }));
});
test("621.1: a start 6 steps away, or on another level, gives nothing", () => {
  assert.deepEqual(run({ leftToday: [{ x: 4, y: 0, z: 0, player: "a" }] }), []);
  assert.deepEqual(run({ leftToday: [{ x: 7, y: 0, z: 1, player: "a" }] }), []);
});
test("621.1: a move that does not end next to Charlie gives nothing", () => {
  assert.deepEqual(run({ to: { x: 8, y: 0, z: 0 }, players: [{ ref: "a", x: 8, y: 0, z: 0 }] }), []);
  assert.deepEqual(run({ to: { x: 9, y: 0, z: 1 }, players: [{ ref: "a", x: 9, y: 0, z: 1 }] }), []);
});
test("621.2: where the player started is read from the move's origin, today's moves, the tiles left today, or the piece before it moved", () => {
  isFur(run({ leftToday: [], from: { x: 6, y: 0, z: 0 } }));
  assert.deepEqual(run({ leftToday: [], from: { x: 2, y: 0, z: 0 } }), []);
  isFur(run({ leftToday: [], moves: [{ player: "a", from: { x: 6, y: 0, z: 0 } }] }));
  isFur(run({ leftToday: [], players: [{ ref: "a", x: 7, y: 0, z: 0 }] }));
  assert.deepEqual(run({ leftToday: [], players: [{ ref: "a", x: 3, y: 0, z: 0 }] }), []);
  // another player's tiles are not this player's start
  assert.deepEqual(run({ leftToday: [{ x: 6, y: 0, z: 0, player: "b" }] }), []);
});
test("621.2: once a day: a player who already got a fur after a move today gets no other", () => {
  assert.deepEqual(run({ pickups: [{ player: "a", entry: "I11" }] }), []);
  isFur(run({ pickups: [{ player: "b", entry: "I11" }, { player: "a", entry: "I1" }] }));
});
test("621.1: next to two Charlies still gives 1 fur", () => {
  isFur(run({ creatures: [at(10, 0, "C14", 1), at(8, 1, "C14", 2)] }));
});
test("621.1: only a living player pets Charlie", () => {
  assert.deepEqual(run({ state: "ghost", players: [{ ref: "a", x: 9, y: 0, z: 0, state: "ghost", deadDay: 1, hearts: 0 }] }), []);
});
test("621.1: other creatures, and other actions, give nothing", () => {
  assert.deepEqual(run({ creatures: [at(10, 0, "C1")] }), []);
  assert.deepEqual(run({ kind: "give_creature" }), []);
});
test("703.4: with no fur or no Charlie in the catalog, or Charlie off the board, the rule does nothing", () => {
  assert.deepEqual(run({ catalog: [charlie, blob] }), []);
  assert.deepEqual(run({ catalog: [fur, blob] }), []);
  assert.deepEqual(run({ creatures: [] }), []);
});
test("621.2: the fur is found by its commission (W21), whatever its id", () => {
  isFur(run({ catalog: [charlie, { ...fur, id: "I40" }] }), "a", "I40");
});
