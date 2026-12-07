import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./528.ts";

const hut = { id: "S7", kind: "structure", name: "Meditation Hut", madeBy: "W25", attrs: { size: { w: 2, h: 2 }, refuge: true } };
const house = { id: "S1", kind: "structure", name: "House", madeBy: "W6", attrs: { size: { w: 2, h: 2 }, refuge: true } };
const catalog = [house, hut];

const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const hutAt = (id: number, x: number, y: number, entry = "S7") => ({ id, entry, x, y, z: 0, w: 2, h: 2 });
const night = (o: any) =>
  rule.night!(makeCtx({ day: 13, catalog, structures: [hutAt(1, 0, 0)], today: { gives: [], pickups: [], moves: [], strikes: [] }, leftToday: [], ...o }), { applied: [] } as any) as any[];

const pts = (player: string) => ({ type: "points", player, delta: 5, reason: "meditating in the Meditation Hut" });

test("528.1: a living player on any tile of the 2x2 Hut who did not move that day gets 5 points", () => {
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const out = night({ players: [player("a", x, y)] });
    assert.deepEqual(out, [pts("a")], `${x},${y}`);
    assert.equal(validateEffect(out[0]), null);
  }
});

test("528.1: a player next to the Hut or elsewhere gets nothing", () => {
  assert.deepEqual(night({ players: [player("a", 2, 0), player("b", -1, -1), player("c", 5, 5)] }), []);
});

test("528.2: a player who moved that day by their own move gets nothing", () => {
  assert.deepEqual(night({ players: [player("a", 0, 0)], today: { gives: [], pickups: [], moves: [{ player: "a", from: { x: 2, y: 0, z: 0 } }], strikes: [] } }), []);
  assert.deepEqual(night({ players: [player("a", 0, 0)], leftToday: [{ x: 2, y: 0, z: 0, player: "a" }] }), []);
  // another player's move doesn't count against them
  assert.deepEqual(night({ players: [player("a", 0, 0)], leftToday: [{ x: 3, y: 3, z: 0, player: "b" }] }), [pts("a")]);
});

test("528.1: dead players and Ghosts get nothing", () => {
  assert.deepEqual(night({ players: [player("d", 0, 0, "dead"), player("g", 1, 0, "ghost"), player("a", 1, 1)] }), [pts("a")]);
});

test("528.2: every living player in the Hut gets 5 points, and a player in another structure gets none", () => {
  assert.deepEqual(night({ structures: [hutAt(1, 0, 0), hutAt(2, 5, 5, "S1")], players: [player("a", 0, 0), player("b", 1, 1), player("c", 5, 5)] }), [pts("a"), pts("b")]);
});

test("703.4: no Meditation Hut on the board, or none in the catalog: nothing happens", () => {
  assert.deepEqual(night({ structures: [], players: [player("a", 0, 0)] }), []);
  assert.deepEqual(night({ catalog: [house], players: [player("a", 0, 0)] }), []);
});
