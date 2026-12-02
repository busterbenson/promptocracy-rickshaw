import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./610.ts";

const heal1 = effects.heal("a", 1);

const house = { id: "S1", kind: "structure", name: "House", madeBy: "W6", attrs: { size: { w: 2, h: 2 }, refuge: true } };
const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 2, deadDay: state === "living" ? null : 1 });
const atHouse = (id: number, x: number, y: number) => ({ id, entry: "S1", x, y, z: 0, w: 2, h: 2 });
const night = (o: any) => rule.night!(makeCtx({ day: 8, catalog: [house], structures: [atHouse(1, 0, 0)], ...o }), { applied: [] }) as any[];

test("610.1: a living player 1 step from the House gets 1 heart back, at night (610.2)", () => {
  const out = night({ players: [player("a", 2, 1)] });
  assert.deepEqual(out, [heal1]);
  assert.equal(validateEffect(out[0]), null);
});
test("610.2: every side and corner of the 2x2 House is next to it", () => {
  for (const [x, y] of [[-1, -1], [0, -1], [1, -1], [2, -1], [-1, 0], [2, 0], [-1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [2, 2]]) {
    assert.equal(night({ players: [player("a", x, y)] }).length, 1, `${x},${y}`);
  }
});
test("610.2: standing in the House or 2 steps away is not next to it", () => {
  assert.deepEqual(night({ players: [player("a", 0, 0), player("b", 1, 1), player("c", 3, 0), player("d", -2, -2)] }), []);
});
test("610.1: dead players and Ghosts get nothing", () => {
  assert.deepEqual(night({ players: [player("d", 2, 0, "dead"), player("g", 2, 1, "ghost"), player("a", -1, 0)] }), [heal1]);
});
test("610.2: a player next to two Houses still gets 1 heart", () => {
  assert.deepEqual(night({ structures: [atHouse(1, 0, 0), atHouse(2, 3, 0)], players: [player("a", 2, 0)] }), [heal1]);
});
test("610.1: nothing next to another structure, with no House on the board, or no House in the catalog", () => {
  assert.deepEqual(night({ structures: [{ id: 1, entry: "S3", x: 0, y: 0, z: 0, w: 2, h: 2 }], players: [player("a", 2, 0)] }), []);
  assert.deepEqual(night({ structures: [], players: [player("a", 2, 0)] }), []);
  assert.deepEqual(night({ catalog: [], players: [player("a", 2, 0)] }), []);
});
