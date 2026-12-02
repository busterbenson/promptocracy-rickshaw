import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./614.ts";

const hole = { id: "S6", kind: "structure", name: "Mole Hole", madeBy: "W14", attrs: { size: { w: 1, h: 1 } } };
const holes = [{ id: 5, entry: "S6", x: 1, y: 1, z: 0, w: 1, h: 1 }, { id: 6, entry: "S6", x: -2, y: 3, z: 0, w: 1, h: 1 }];

test("614.1: the night isn't told that an Era ended yet, so the Mole Holes are not removed (it waits for that power, 107.10)", () => {
  const ctx = makeCtx({ day: 8, catalog: [hole], structures: holes, players: [{ ref: "a", x: 0, y: 0, z: 0, state: "living", hearts: 3, items: {} }] });
  assert.deepEqual(rule.night!(ctx, { applied: [] } as any), []);
});

test("614: with no Mole Hole in the catalog or on the board, nothing happens (703.4)", () => {
  assert.deepEqual(rule.night!(makeCtx({ day: 8, catalog: [] }), { applied: [] } as any), []);
});

test("614: it has no other hook", () => {
  const r = rule as any;
  for (const hook of ["actionAllowed", "afterAction", "placement", "giveItem", "giveCreature", "onJoin", "dayEnd"]) assert.equal(r[hook], undefined, hook);
});
