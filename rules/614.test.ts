import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./614.ts";

const hole = { id: "S6", kind: "structure", name: "Mole Hole", madeBy: "W14", attrs: { size: { w: 1, h: 1 } } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: "1x1" } };
const holes = [{ id: 5, entry: "S6", x: 1, y: 1, z: 0, w: 1, h: 1 }, { id: 6, entry: "S6", x: -2, y: 3, z: 0, w: 1, h: 1 }];
const shedOn = { id: 7, entry: "S9", x: 3, y: 3, z: 0, w: 1, h: 1 };
const era = { era: 1, name: null, champion: "a", day: 8 };
const player = { ref: "a", x: 0, y: 0, z: 0, state: "living", hearts: 3, items: {} };
const night = (o: any) => rule.night!(makeCtx({ day: 8, players: [player], ...o }), { applied: [] } as any) as any[];

test("614.1: the night an Era ends, both Mole Holes are removed", () => {
  const e = night({ catalog: [shed, hole], structures: holes, eraEnded: era });
  assert.equal(e.length, 2);
  for (const x of e) assert.equal(validateEffect(x), null);
  assert.deepEqual(e.map((x) => x.target.structure), [5, 6]);
  assert.ok(e.every((x) => x.type === "remove"));
});

test("614.1: only Mole Holes close; other structures stay", () => {
  const e = night({ catalog: [shed, hole], structures: [holes[0], shedOn, holes[1]], eraEnded: era });
  assert.deepEqual(e.map((x) => x.target.structure), [5, 6]);
});

test("614.1: a night no Era ended removes nothing", () => {
  assert.deepEqual(night({ catalog: [shed, hole], structures: holes }), []);
  assert.deepEqual(night({ catalog: [shed, hole], structures: holes, eraEnded: null }), []);
});

test("614: with no Mole Hole in the catalog or on the board, nothing happens (703.4)", () => {
  assert.deepEqual(night({ catalog: [], eraEnded: era }), []);
  assert.deepEqual(night({ catalog: [shed, hole], structures: [shedOn], eraEnded: era }), []);
});

test("614: it has no other hook", () => {
  const r = rule as any;
  for (const hook of ["actionAllowed", "afterAction", "placement", "giveItem", "giveCreature", "onJoin", "dayEnd"]) assert.equal(r[hook], undefined, hook);
});
