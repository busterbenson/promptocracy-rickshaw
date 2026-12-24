import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./401.ts";

test("401.1 (P141): the proposer of an applied proposal gets 150 points", () => {
  const out = rule.onEnacted!(makeCtx(), { number: 8, player: "p1" } as any) as any[];
  assert.deepEqual(out, [{ type: "points", player: "p1", delta: 150, reason: "P8 was applied" }]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("401.1 (P141): no longer 10, 15, 20, 30, 40, 50, 65, 85 or 100 points", () => {
  const out = rule.onEnacted!(makeCtx(), { number: 92, player: "p2" } as any) as any[];
  assert.equal(out.length, 1);
  assert.notEqual(out[0].delta, 10);
  assert.notEqual(out[0].delta, 15);
  assert.notEqual(out[0].delta, 20);
  assert.notEqual(out[0].delta, 30);
  assert.notEqual(out[0].delta, 40);
  assert.notEqual(out[0].delta, 50);
  assert.notEqual(out[0].delta, 65);
  assert.notEqual(out[0].delta, 85);
  assert.notEqual(out[0].delta, 100);
  assert.equal(out[0].delta, 150);
  assert.equal(out[0].player, "p2");
  assert.equal(validateEffect(out[0]), null);
});

const charlie = { id: "C14", kind: "creature", name: "Charlie", madeBy: "W3", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: {} };
const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const at = (x: number, y: number, entry = "C14", id = 1, z = 0) => ({ id, entry, x, y, z, hearts: 3, resting: false, items: {} });
const night = (o: any) => rule.night!(makeCtx({ day: 7, catalog: [blob, charlie], ...o }), { applied: [] } as any) as any[];
const charlieOnly = (o: any) => night(o).filter((e) => e.reason === "next to Charlie");

test("401.2 (P133): a living player next to Charlie gets 50 points, diagonals included", () => {
  const out = charlieOnly({ players: [player("a", 1, 0), player("b", 1, 1), player("c", 3, 0)], creatures: [at(0, 0)] });
  assert.deepEqual(out, [
    { type: "points", player: "a", delta: 50, reason: "next to Charlie" },
    { type: "points", player: "b", delta: 50, reason: "next to Charlie" },
  ]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("401.2 (P133): no longer 5, 10, 15, 25, 30 or 40 points next to Charlie", () => {
  const out = charlieOnly({ players: [player("a", 0, 1)], creatures: [at(0, 0)] });
  assert.equal(out.length, 1);
  assert.notEqual(out[0].delta, 5);
  assert.notEqual(out[0].delta, 10);
  assert.notEqual(out[0].delta, 15);
  assert.notEqual(out[0].delta, 25);
  assert.notEqual(out[0].delta, 30);
  assert.notEqual(out[0].delta, 40);
  assert.equal(out[0].delta, 50);
});

test("401.2: dead players and Ghosts get nothing; another level or 2 steps away is not next to", () => {
  assert.deepEqual(charlieOnly({ players: [player("d", 1, 0, "dead"), player("g", 0, 1, "ghost"), player("u", 1, 1, "living", 1), player("f", 2, 2)], creatures: [at(0, 0)] }), []);
});

test("401.2: once a day: 50 points even when next to two Charlies", () => {
  const out = charlieOnly({ players: [player("a", 1, 0)], creatures: [at(0, 0, "C14", 1), at(2, 0, "C14", 2)] });
  assert.deepEqual(out, [{ type: "points", player: "a", delta: 50, reason: "next to Charlie" }]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("401.2: other creatures give nothing, and nothing without Charlie in the catalog or on the board", () => {
  assert.deepEqual(charlieOnly({ players: [player("a", 1, 0)], creatures: [at(0, 0, "C1")] }), []);
  assert.deepEqual(charlieOnly({ catalog: [blob], players: [player("a", 1, 0)], creatures: [at(0, 0)] }), []);
  assert.deepEqual(charlieOnly({ players: [player("a", 1, 0)], creatures: [] }), []);
});

test("401.3 (P132): each night every living player gets 30 points; dead players and Ghosts get none", () => {
  const out = night({ players: [player("a", 5, 5), player("d", 6, 6, "dead"), player("g", 7, 7, "ghost"), player("b", 9, 9)], creatures: [] });
  assert.deepEqual(out, [
    { type: "points", player: "a", delta: 30, reason: "staying alive" },
    { type: "points", player: "b", delta: 30, reason: "staying alive" },
  ]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("401.3 (P132): no longer 3, 6, 10, 15 or 20 points for staying alive", () => {
  const out = night({ players: [player("a", 5, 5)], creatures: [] });
  assert.equal(out.length, 1);
  assert.notEqual(out[0].delta, 3);
  assert.notEqual(out[0].delta, 6);
  assert.notEqual(out[0].delta, 10);
  assert.notEqual(out[0].delta, 15);
  assert.notEqual(out[0].delta, 20);
  assert.equal(out[0].delta, 30);
});

test("401.3: comes on top of 401.2's 50 points next to Charlie", () => {
  const out = night({ players: [player("a", 1, 0)], creatures: [at(0, 0)] });
  assert.deepEqual(out, [
    { type: "points", player: "a", delta: 50, reason: "next to Charlie" },
    { type: "points", player: "a", delta: 30, reason: "staying alive" },
  ]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("401.3: no living players, no points", () => {
  assert.deepEqual(night({ players: [player("d", 1, 0, "dead")], creatures: [] }), []);
});
