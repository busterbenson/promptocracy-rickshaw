import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./613.ts";

const mole = { id: "C15", kind: "creature", name: "Mole", madeBy: "W14", attrs: { hearts: 3, temper: "neutral" } };
const hole = { id: "S6", kind: "structure", name: "Mole Hole", madeBy: "W14", attrs: { size: { w: 1, h: 1 } } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: "1x1" } };
const catalog = [shed, mole, hole];

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const holes = [{ id: 5, entry: "S6", x: 1, y: 1, z: 0, w: 1, h: 1 }, { id: 6, entry: "S6", x: -2, y: 3, z: 0, w: 1, h: 1 }];
const movedBy = (...refs: string[]) => ({ gives: [], pickups: [], moves: refs.map((player) => ({ player, from: { x: 0, y: 0, z: 0 } })) });
const ctxOf = (o: any) => makeCtx({ day: 8, catalog, structures: holes, today: movedBy(), leftToday: [], ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
/** A move effect of that player's piece to that tile, checked against literal values (whatever the engine names the fields). */
const isMove = (e: any, ref: string, x: number, y: number, z = 0) =>
  e.type === "move" && Object.values(e).includes(ref) && Object.values(e).some((v) => JSON.stringify(v) === JSON.stringify({ x, y, z }));

test("613.1, 613.2: a living player who moved today onto a Mole Hole is moved to the other Mole Hole that night", () => {
  const e = night({ players: [player("a", 1, 1), player("b", 4, 4)], today: movedBy("a", "b") });
  assert.equal(e.length, 1);
  assert.equal(validateEffect(e[0]), null);
  assert.ok(isMove(e[0], "a", -2, 3), JSON.stringify(e[0]));
  const back = night({ players: [player("a", -2, 3)], today: movedBy("a") });
  assert.equal(back.length, 1);
  assert.ok(isMove(back[0], "a", 1, 1), JSON.stringify(back[0]));
});

test("613.2: a move recorded only as a tile left today counts too", () => {
  const e = night({ players: [player("a", 1, 1)], today: movedBy(), leftToday: [{ x: 0, y: 0, z: 0, player: "a" }] });
  assert.equal(e.length, 1);
  assert.ok(isMove(e[0], "a", -2, 3));
});

test("613.2: a Ghost who moved today onto a Mole Hole is moved to the other one too", () => {
  const e = night({ players: [player("g", 1, 1, "ghost")], today: movedBy("g") });
  assert.equal(e.length, 1);
  assert.equal(validateEffect(e[0]), null);
  assert.ok(isMove(e[0], "g", -2, 3), JSON.stringify(e[0]));
  assert.deepEqual(night({ players: [player("g", 1, 1, "ghost")], today: movedBy() }), []);
});

test("613.2: a player who didn't move today, a dead player, or a player off the holes is not moved", () => {
  assert.deepEqual(night({ players: [player("a", 1, 1)], today: movedBy() }), []);
  assert.deepEqual(night({ players: [player("d", 1, 1, "dead")], today: movedBy("d") }), []);
  assert.deepEqual(night({ players: [player("a", 2, 2)], today: movedBy("a") }), []);
});

test("613.2: nobody is moved onto a Mole Hole a piece or creature stands on; players go in order and each sees the move before", () => {
  assert.deepEqual(night({ players: [player("a", 1, 1), player("b", -2, 3)], today: movedBy("a", "b") }), []);
  const creature = { id: 1, entry: "C15", x: -2, y: 3, z: 0, hearts: 3, resting: false, items: {} };
  assert.deepEqual(night({ players: [player("a", 1, 1)], creatures: [creature], today: movedBy("a") }), []);
});

test("613.2: with more or fewer than two Mole Holes nobody is moved", () => {
  assert.deepEqual(night({ players: [player("a", 1, 1)], structures: [holes[0]], today: movedBy("a") }), []);
  assert.deepEqual(night({ players: [player("a", 1, 1)], structures: [...holes, { id: 7, entry: "S6", x: 3, y: 3, z: 0, w: 1, h: 1 }], today: movedBy("a") }), []);
  assert.deepEqual(night({ players: [player("a", 1, 1)], structures: [{ id: 5, entry: "S9", x: 1, y: 1, z: 0, w: 1, h: 1 }, holes[1]], today: movedBy("a") }), []);
});

test("613: while the Mole Hole is not in the catalog the rule does nothing (703.4)", () => {
  assert.deepEqual(night({ catalog: [shed, mole], players: [player("a", 1, 1)], today: movedBy("a") }), []);
  assert.deepEqual(night({ catalog: [shed], players: [player("a", 1, 1)], today: movedBy("a") }), []);
});
