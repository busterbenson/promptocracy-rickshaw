import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./615.ts";

const base = [
  { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } },
  { id: "C2", kind: "creature", name: "Cat", attrs: { hearts: 3, temper: "neutral" } },
  { id: "S2", kind: "structure", name: "Shed", attrs: { size: { w: 1, h: 1 } } },
];
const hole = { id: "S6", kind: "structure", name: "Mole Hole", madeBy: "W14", attrs: { size: { w: 1, h: 1 } } };
const catalog = [...base, hole];
const blob = { id: 1, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false };
const holes = [{ id: 1, entry: "S6", x: 0, y: 0, z: 0, w: 1, h: 1 }, { id: 2, entry: "S6", x: 5, y: 5, z: 0, w: 1, h: 1 }];
const ask = (o: any, creature: any, ref: string) => {
  const ctx = makeCtx({ day: 9, catalog, players: [{ ref: "a", x: 0, y: 0 }, { ref: "d", x: 5, y: 5, state: "dead" }, { ref: "g", x: 0, y: 0, state: "ghost" }, { ref: "out", x: 1, y: 1 }], structures: holes, ...o });
  return rule.biteAllowed!(ctx, creature, ctx.players.find((p) => p.ref === ref)!);
};

test("615: a living player on either Mole Hole can't be bitten by a hostile creature; the refusal names this rule", () => {
  assert.match((ask({}, blob, "a") as any).error, /615\.1/);
  assert.match((ask({ players: [{ ref: "a", x: 5, y: 5 }] }, { ...blob, x: 4, y: 5 }, "a") as any).error, /615\.1/);
});
test("615: off a Mole Hole, or on another structure, a player can be bitten", () => {
  assert.equal(ask({}, blob, "out"), null);
  assert.equal(ask({ structures: [{ id: 3, entry: "S2", x: 0, y: 0, z: 0, w: 1, h: 1 }] }, blob, "a"), null);
  assert.equal(ask({ structures: [] }, blob, "a"), null);
});
test("615: only hostile creatures are held back, and only for living players", () => {
  assert.equal(ask({}, { ...blob, entry: "C2" }, "a"), null);
  assert.equal(ask({}, blob, "d"), null);
  assert.equal(ask({}, blob, "g"), null);
});
test("615: while the Mole Hole (W14) is not in the catalog the rule does nothing", () => {
  assert.equal(ask({ catalog: base, structures: [{ id: 1, entry: "S2", x: 0, y: 0, z: 0, w: 1, h: 1 }] }, blob, "a"), null);
  assert.equal(ask({ catalog: base, structures: [] }, blob, "a"), null);
});
test("615: ctx.mayBite runs this rule's answer", () => {
  const ctx = makeCtx({ day: 9, catalog, modules: [rule], players: [{ ref: "a", x: 0, y: 0 }, { ref: "out", x: 1, y: 1 }], structures: holes });
  assert.equal(ctx.mayBite(blob, "a"), false);
  assert.equal(ctx.mayBite(blob, "out"), true);
});
