import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./609.ts";

const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: { acquired: "706" } };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const cat = { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { hearts: 3, temper: "neutral" } };
const plain = { id: "C20", kind: "creature", name: "Plain", attrs: { hearts: 2 } };
const ghosty = { id: "C21", kind: "creature", name: "Wisp", attrs: { temper: "hostile" } };
const bonus = effects.points("m", 3, "the first Flower to a hostile creature today (609.2)");   // 609.2: nobody gave a hostile creature a Flower earlier today, so the giver is first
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
  assert.deepEqual(after(), [effects.eat(4, "I1"), effects.hurt(4, 1), bonus]);
});
test("609.1 and 601.2: a hostile creature with no hearts in the catalog eats it but loses none", () => {
  assert.deepEqual(after({ creatures: [creature({ entry: "C21", hearts: null })] }), [effects.eat(4, "I1"), bonus]);
});
test("609.1 and 602.1: a neutral creature keeps it, and one with no temper is neutral", () => {
  assert.deepEqual(after({ creatures: [creature({ entry: "C12" })] }), []);
  assert.deepEqual(after({ creatures: [creature({ entry: "C20" })] }), []);
});
test("609.1: the Flower is found by its commission (W4), whatever its id", () => {
  const moved = { ...flower, id: "I7" };
  assert.equal(give({ catalog: [moved, blob], entry: "I7" }), null);
  assert.deepEqual(after({ catalog: [moved, blob], entry: "I7" }), [effects.eat(4, "I7"), effects.hurt(4, 1), bonus]);
  assert.equal(give({ catalog: [moved, blob], entry: "I1" }), undefined);
});
test("703.4: with no Flower in the catalog the rule does nothing, and other items aren't its to say", () => {
  assert.equal(give({ catalog: [blob] }), undefined);
  assert.deepEqual(after({ catalog: [blob] }), []);
  assert.equal(give({ entry: "I2" }), undefined);
  assert.deepEqual(after({ entry: "I2" }), []);
});
const today = (gives: any[]) => ({ gives, pickups: [], moves: [] });
const afterWith = (gives: any[], o: any = {}) => {
  const ctx = makeCtx({ day: 5, catalog: o.catalog ?? catalog, creatures: o.creatures ?? [creature()], players: o.players ?? [{ ref: "m", x: 0, y: 0, z: 0 }], today: today(gives) });
  return rule.afterAction!(ctx, { ref: "m" } as any, { kind: "give_creature", creature: ctx.creatures[0].id, entry: "I1" } as any) as any[];
};
test("609.2: the first Flower a living player gives a hostile creature today gives 3 points, after the eat and the hurt", () => {
  assert.deepEqual(afterWith([]), [effects.eat(4, "I1"), effects.hurt(4, 1), bonus]);
  assert.equal(validateEffect(bonus), null);
});
test("609.2: not when anyone already gave a hostile creature a Flower today (even one that has since died or left the board)", () => {
  assert.deepEqual(afterWith([{ giver: "x", entry: "I1", to: { creature: 9, entry: "C1" } }]), [effects.eat(4, "I1"), effects.hurt(4, 1)]);
  assert.deepEqual(afterWith([{ giver: "m", entry: "I1", to: { creature: 9, entry: "C21" } }]), [effects.eat(4, "I1"), effects.hurt(4, 1)]);
});
test("609.2: a give to a player, to a neutral creature, or of another item today does not count as first", () => {
  assert.deepEqual(afterWith([{ giver: "x", entry: "I1", to: { player: "y" } }, { giver: "x", entry: "I1", to: { creature: 8, entry: "C12" } }, { giver: "x", entry: "I2", to: { creature: 9, entry: "C1" } }]), [effects.eat(4, "I1"), effects.hurt(4, 1), bonus]);
});
test("609.2: a giver who is not living, or a neutral target, earns nothing", () => {
  assert.equal(afterWith([], { players: [{ ref: "m", x: 0, y: 0, z: 0, state: "ghost", deadDay: 1, hearts: 0 }] }).some((e: any) => e.type === "points"), false);
  assert.equal(after({ creatures: [creature({ entry: "C12" })] }).some((e: any) => e.type === "points"), false);
});
test("609.1: other actions are not this rule's", () => {
  assert.deepEqual(rule.afterAction!(ctxOf(), { ref: "m" } as any, { kind: "move", to: { x: 1, y: 1, z: 0 } } as any), []);
});

const flankers = [{ ref: "m", x: 0, y: 0, z: 0 }, { ref: "n", x: 2, y: 0, z: 0 }];
test("609.1 with 605.1 (P12 prevails, 108.1): unflanked, a Flower still hurts a creature but never takes its last heart", () => {
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })] }), [effects.eat(4, "I1"), bonus]);        // 1 heart, nobody opposite: not hurt
  assert.deepEqual(after({ creatures: [creature({ hearts: 2 })] }), [effects.eat(4, "I1"), effects.hurt(4, 1), bonus]);   // 2 -> 1 is allowed
});
test("609.1 with 605.1: flanked by two living players on opposite sides, the last heart goes", () => {
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })], players: flankers }), [effects.eat(4, "I1"), effects.hurt(4, 1), bonus]);
});
test("609.1 with 605.1: a flanker who is not living, or on the same side, does not flank", () => {
  const dead = [flankers[0], { ...flankers[1], state: "dead", hearts: 0, deadDay: 1 }];
  const sameSide = [flankers[0], { ref: "n", x: 1, y: 1, z: 0 }];
  assert.equal(after({ creatures: [creature({ hearts: 1 })], players: dead }).some((e: any) => e.type === "hurt"), false);
  assert.equal(after({ creatures: [creature({ hearts: 1 })], players: sameSide }).some((e: any) => e.type === "hurt"), false);
});
