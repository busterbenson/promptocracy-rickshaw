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

// 610.3 (P85): the Meditation Hut (W25) heals the living players standing on it at night.
const hut = { id: "S7", kind: "structure", name: "Meditation Hut", madeBy: "W25", attrs: { size: { w: 2, h: 2 } } };
const atHut = (id: number, x: number, y: number) => ({ id, entry: "S7", x, y, z: 0, w: 2, h: 2 });
test("610.3: a living player on any tile of the Meditation Hut gets 1 heart back at night", () => {
  for (const [x, y] of [[10, 10], [11, 10], [10, 11], [11, 11]]) {
    const out = night({ catalog: [house, hut], structures: [atHut(7, 10, 10)], players: [player("a", x, y)] });
    assert.deepEqual(out, [heal1], `${x},${y}`);
    assert.equal(validateEffect(out[0]), null);
  }
});
test("610.3: next to the Hut, dead players and Ghosts on it get nothing", () => {
  const out = night({ catalog: [house, hut], structures: [atHut(7, 10, 10)], players: [player("b", 12, 10), player("d", 10, 10, "dead"), player("g", 11, 11, "ghost")] });
  assert.deepEqual(out, []);
});
test("610.3: no Meditation Hut in the catalog, or none on the board: nothing (703.4)", () => {
  assert.deepEqual(night({ catalog: [house], structures: [atHut(7, 10, 10)], players: [player("a", 10, 10)] }), []);
  assert.deepEqual(night({ catalog: [house, hut], structures: [], players: [player("a", 10, 10)] }), []);
});
test("610.3: on the Hut and next to the House, a player gets each heart (610.1 and 610.3)", () => {
  const out = night({ catalog: [house, hut], structures: [atHouse(1, 0, 0), atHut(7, 2, 0)], players: [player("a", 2, 0)] });
  assert.deepEqual(out, [heal1, heal1]);
});

// The House is 4x4 (Buster, 2026-12-02), anchored at (4,-3): x 4..7, y -3..0.
const house4 = { id: "S1", entry: "S1", x: 4, y: -3, z: 0, w: 4, h: 4 };
test("610.2: every one of the 20 tiles around a 4x4 House is next to it, and none of the 16 tiles in it, nor any 2 steps away", () => {
  const ring: number[][] = [], within: number[][] = [], far: number[][] = [];
  for (let x = 1; x <= 10; x++) for (let y = -6; y <= 3; y++) {
    const inX = x >= 4 && x <= 7, inY = y >= -3 && y <= 0;
    if (inX && inY) within.push([x, y]);
    else if (x >= 3 && x <= 8 && y >= -4 && y <= 1) ring.push([x, y]);
    else far.push([x, y]);
  }
  assert.equal(within.length, 16);
  assert.equal(ring.length, 20);
  for (const [x, y] of ring) assert.deepEqual(night({ structures: [house4], players: [player("a", x, y)] }), [heal1], `${x},${y}`);
  for (const [x, y] of [...within, ...far]) assert.deepEqual(night({ structures: [house4], players: [player("a", x, y)] }), [], `${x},${y}`);
});
test("610.2: on a board laid out like the live one (12-02) nobody is next to the 4x4 House: players at 4,-1 and 4,-3 are inside it, one at 7,-5 is 2 steps off, 2,-1 and 2,-5 too; one step west of the House (3,-1) is next to it", () => {
  const players = [player("ada", 4, -1), player("bo", 4, -3), player("cy", 7, -5), player("dee", 2, -1), player("eli", 2, -5)];
  assert.deepEqual(night({ structures: [house4], players }), []);
  assert.deepEqual(night({ structures: [house4], players: [...players.slice(0, 3), player("dee", 3, -1), players[4]] }), [effects.heal("dee", 1)]);
});
