import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./609.ts";

const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: { acquired: "706" } };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const cat = { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { hearts: 3, temper: "neutral" } };
const plain = { id: "C20", kind: "creature", name: "Plain", attrs: { hearts: 2 } };
const ghosty = { id: "C21", kind: "creature", name: "Wisp", attrs: { temper: "hostile" } };
const catalog = [flower, blob, cat, plain, ghosty];
const creature = (o: any = {}) => ({ id: 4, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false, items: {}, ...o });
const ctxOf = (o: any = {}) => makeCtx({ day: 5, catalog: o.catalog ?? catalog, creatures: o.creatures ?? [creature()], players: o.players ?? [{ ref: "m", x: 0, y: 0, z: 0 }] });
const give = (o: any = {}) => { const ctx = ctxOf(o); return rule.giveCreature!(ctx, { ref: "m" } as any, o.target ?? ctx.creatures[0], o.entry ?? "I1"); };
const after = (o: any = {}) => { const ctx = ctxOf(o); return rule.afterAction!(ctx, { ref: "m" } as any, { kind: "give_creature", creature: o.target ?? ctx.creatures[0], entry: o.entry ?? "I1" } as any) as any[]; };

test("609.1: a player next to a creature can give it a Flower, diagonals included", () => {
  assert.equal(give(), null);
  assert.equal(give({ creatures: [creature({ x: 1, y: 1 })] }), null);
  assert.equal(give({ creatures: [creature({ x: -1, y: -1 })] }), null);
});
test("609.1: not from farther away, or on another level", () => {
  assert.match((give({ creatures: [creature({ x: 2, y: 0 })] }) as any).error, /next to it/);
  assert.match((give({ creatures: [creature({ z: 1 })] }) as any).error, /next to it/);
});
test("609.1: the give works whether the creature is named by its id or handed whole", () => {
  assert.equal(give({ target: 4 }), null);
});
test("609.1: a hostile creature eats the Flower and loses 1 heart", () => {
  assert.deepEqual(after(), [effects.eat(4, "I1"), effects.hurt(4, 1)]);
});
test("609.1 and 601.2: a hostile creature with no hearts in the catalog eats it but loses none", () => {
  assert.deepEqual(after({ creatures: [creature({ entry: "C21", hearts: null })] }), [effects.eat(4, "I1")]);
});
test("609.1 and 602.1: a neutral creature keeps it, and one with no temper is neutral", () => {
  assert.deepEqual(after({ creatures: [creature({ entry: "C12" })] }), []);
  assert.deepEqual(after({ creatures: [creature({ entry: "C20" })] }), []);
});
test("609.1: the Flower is found by its commission (W4), whatever its id", () => {
  const moved = { ...flower, id: "I7" };
  assert.equal(give({ catalog: [moved, blob], entry: "I7" }), null);
  assert.deepEqual(after({ catalog: [moved, blob], entry: "I7" }), [effects.eat(4, "I7"), effects.hurt(4, 1)]);
  assert.equal(give({ catalog: [moved, blob], entry: "I1" }), undefined);
});
test("703.4: with no Flower in the catalog the rule does nothing, and other items aren't its to say", () => {
  assert.equal(give({ catalog: [blob] }), undefined);
  assert.deepEqual(after({ catalog: [blob] }), []);
  assert.equal(give({ entry: "I2" }), undefined);
  assert.deepEqual(after({ entry: "I2" }), []);
});
test("609.2 (dormant): a Flower given to a hostile creature gives no points yet, first today or not", () => {
  const out = after({ players: [{ ref: "m", x: 0, y: 0, z: 0, state: "living" }] });
  assert.equal(out.length, 2);
  assert.equal(out.some((e: any) => e.kind === "points"), false);
  assert.equal(after({ creatures: [creature({ entry: "C12" })] }).some((e: any) => e.kind === "points"), false);
});
test("609.1: other actions are not this rule's", () => {
  assert.deepEqual(rule.afterAction!(ctxOf(), { ref: "m" } as any, { kind: "move", to: { x: 1, y: 1, z: 0 } } as any), []);
});
