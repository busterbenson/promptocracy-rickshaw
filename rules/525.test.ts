import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./525.ts";

const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const flowerStructure = { id: "S3", kind: "structure", name: "Flower", madeBy: "P33", attrs: {} };
const cloak = { id: "I2", kind: "item", name: "Invisible Cloak", madeBy: "P28", attrs: {} };
const a = { ref: "a", x: 0, y: 0, z: 0, state: "living", hearts: 3, items: {} };
const b = { ref: "b", x: 3, y: 3, z: 0, state: "living", hearts: 3, items: {} };
const toCreature = { creature: 7, entry: "C1" };
const ctxOf = (o: any = {}) => makeCtx({ day: 13, catalog: [flower, flowerStructure, cloak], players: [a, b], ...o });
const marks = (ctx: any, p: any) => rule.avatarMarks!(ctx, p);

test("525: the module is rule 525", () => {
  assert.equal(rule.rule, 525);
});

test("525.1: a living player who gave a Flower to a creature today is drawn with that Flower, and nobody else is", () => {
  const ctx = ctxOf({ today: { gives: [{ giver: "a", entry: "I1", to: toCreature }] } });
  assert.deepEqual(marks(ctx, a), ["I1"]);
  assert.equal(marks(ctx, b), undefined);
});

test("525.1: until the next day: with no gives today (the record is empty again when the next day begins) nobody is marked", () => {
  assert.equal(marks(ctxOf({ today: { gives: [] } }), a), undefined);
  assert.equal(marks(ctxOf(), a), undefined);
});

test("525.1: only a Flower given to a creature counts: not another item, not a Flower given to a player, not the Flower structure", () => {
  const gives = [{ giver: "a", entry: "I2", to: toCreature }, { giver: "a", entry: "I1", to: { player: "b" } }, { giver: "a", entry: "S3", to: toCreature }];
  assert.equal(marks(ctxOf({ today: { gives } }), a), undefined);
});

test("525.1: a player who is not living is not drawn with the flower", () => {
  const ctx = ctxOf({ today: { gives: [{ giver: "a", entry: "I1", to: toCreature }] } });
  assert.equal(marks(ctx, { ...a, state: "dead" }), undefined);
  assert.equal(marks(ctx, { ...a, state: "ghost" }), undefined);
});

test("525.1: the Flower is the item W4 made, whatever its id", () => {
  const ctx = ctxOf({ catalog: [{ ...flower, id: "I42" }, flowerStructure], today: { gives: [{ giver: "a", entry: "I42", to: toCreature }] } });
  assert.deepEqual(marks(ctx, a), ["I42"]);
});

test("525: while the Flower (W4) is not in the catalog the rule does nothing (703.4)", () => {
  const ctx = ctxOf({ catalog: [cloak], today: { gives: [{ giver: "a", entry: "I1", to: toCreature }] } });
  assert.equal(marks(ctx, a), undefined);
});

test("525: the rule answers only avatarMarks: it refuses nothing and returns no effects", () => {
  assert.deepEqual(Object.keys(rule).filter((k) => k !== "rule"), ["avatarMarks"]);
});
