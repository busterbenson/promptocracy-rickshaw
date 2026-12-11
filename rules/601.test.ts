import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { attributes } from "./601.ts";
import rule602, { attributes as a602 } from "./602.ts";

test("601: defines hearts for creatures, with words for a creature that has none (601.2)", () => {
  assert.equal(rule.rule, 601);
  assert.deepEqual(attributes.map((a) => [a.key, a.type, a.kinds, a.missing]), [["hearts", "number", ["creature"], "Can't be hurt"]]);
});
test("601 and 602 define different keys: one definer per key (703.3)", () => {
  assert.equal(rule602.rule, 602);
  const keys = [...attributes, ...a602].map((a) => a.key);
  assert.equal(new Set(keys).size, keys.length);
});
const lying = { id: "S3", kind: "structure", name: "Flower", madeBy: "P33", attrs: { size: "1x1" } };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const gold = { id: "S5", kind: "structure", name: "Golden Flower", madeBy: "P43", attrs: { size: "1x1" } };
const ctxOf = (o: any = {}) => makeCtx({
  catalog: o.catalog ?? [lying, flower, gold],
  players: [{ ref: "a", state: "living", hearts: 2, x: 0, y: 0, z: 0, ...o.me }],
  structures: o.structures ?? [{ id: 1, entry: "S3", x: 1, y: 0, z: 0, w: 1, h: 1 }, { id: 2, entry: "S5", x: 5, y: 5, z: 0, w: 1, h: 1 }],
  today: { gives: [], pickups: o.pickups ?? [], moves: [] },
});
const move = (x: number, y: number, o: any = {}) => rule.afterAction!(ctxOf(o), { ref: "a" } as any, { kind: "move", to: { x, y, z: 0 } } as any) as any[];

test("601.4: a living player who moves onto the Flower lying on the board gets 1 heart back (the engine caps it at the most they can have)", () => {
  assert.deepEqual(move(1, 0), [effects.heal("a", 1)]);
  assert.equal(validateEffect(move(1, 0)[0]), null);
  assert.deepEqual(move(1, 0, { me: { hearts: 3 } }), [effects.heal("a", 1)]);   // at the max: the engine writes nothing, the rule need not know
});
test("601.1 (P95): with 5 hearts to start, a player at 3 or 4 hearts is below the most and still gets the Flower's heart", () => {
  assert.deepEqual(move(1, 0, { me: { hearts: 4 } }), [effects.heal("a", 1)]);
  assert.equal(validateEffect(move(1, 0, { me: { hearts: 4 } })[0]), null);
  assert.deepEqual(move(1, 0, { me: { hearts: 5 } }), [effects.heal("a", 1)]);   // at the new max of 5: the engine caps it and writes nothing
});
test("601.4 with 516.4 (Codex P2 on #42): picking a Flower from the Golden Flower heals too, once a day like the pick itself", () => {
  assert.deepEqual(move(5, 5), [effects.heal("a", 1)]);
  assert.deepEqual(move(5, 5, { pickups: [{ player: "a", entry: "I1" }] }), []);   // already picked a Flower today: 516.4 gives none, so no heal
  assert.deepEqual(move(5, 5, { pickups: [{ player: "b", entry: "I1" }] }), [effects.heal("a", 1)]);
});
test("601.4: nothing for another tile, another action, or a player who is not living", () => {
  assert.deepEqual(move(2, 0), []);
  assert.deepEqual(rule.afterAction!(ctxOf(), { ref: "a" } as any, { kind: "give_item", entry: "I1" } as any), []);
  assert.deepEqual(move(1, 0, { me: { state: "dead", hearts: 0, deadDay: 1 } }), []);
  assert.deepEqual(move(1, 0, { me: { state: "ghost", hearts: 0, deadDay: 1 } }), []);
});
test("601.4 and 703.4: while the Flower on the board or the Flower item is not in the catalog, nothing happens", () => {
  assert.deepEqual(move(1, 0, { catalog: [flower] }), []);
  assert.deepEqual(move(1, 0, { catalog: [lying] }), []);
  assert.deepEqual(move(5, 5, { catalog: [lying, gold] }), []);
});

const LA = "America/Los_Angeles";
test("601.5: the night's heal is rule 602's (602.5's exception, so it comes after the bites): rule 601 has no night hook and heals nobody on its own turn", () => {
  assert.equal((rule as any).night, undefined);
});
test("601.5: the rule lists itself for the Day Info Card on a full-moon day only (405.3)", () => {
  assert.equal(rule.moonCondition!(makeCtx({ now: "2024-04-23T19:00:00Z", settings: { "game.timezone": LA } }) as any), true);
  assert.equal(rule.moonCondition!(makeCtx({ now: "2024-04-15T19:00:00Z", settings: { "game.timezone": LA } }) as any), false);
});
