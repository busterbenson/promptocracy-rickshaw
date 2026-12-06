import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import { effects } from "promptocracy/engine";
import rule from "./706.ts";

const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: { acquired: "706" } };
const give = (me: any, them: any, o: any = {}) => rule.giveItem!(makeCtx({ catalog: o.catalog ?? [flower], turn: o.turn, players: [{ ref: "m", x: 0, y: 0, ...me }, { ref: "t", x: 5, y: 5, ...them }] }), { ref: "m" }, o.target ?? "t", o.entry ?? "I1");

test("706.1: a living player may give the Flower to another player, however far away", () => {
  assert.equal(give({}, {}), null);
});
test("706.1: to a dead player and to a Ghost too", () => {
  assert.equal(give({}, { state: "dead", deadDay: 1 }), null);
  assert.equal(give({}, { state: "ghost", deadDay: 1 }), null);
});
test("706.1: not to yourself; not by a dead player or a Ghost; not twice in a day", () => {
  assert.match(give({}, {}, { target: "m" })!.error, /another player/);
  assert.match(give({ state: "dead", deadDay: 1 }, {})!.error, /living player/);
  assert.match(give({ state: "ghost", deadDay: 1 }, {})!.error, /living player/);
  assert.match(give({}, {}, { turn: { given: [{ entry: "I1", to: "x" }] } })!.error, /already gave a Flower today/);
});
test("706.1: says nothing (undefined) about another item, or when no Flower is in the catalog (703.4)", () => {
  assert.equal(give({}, {}, { entry: "I2" }), undefined);
  assert.equal(give({}, {}, { catalog: [] }), undefined);
});
test("706.1: the Flower is found by its commission, whatever its id", () => {
  const moved = { ...flower, id: "I7" };
  assert.equal(give({}, {}, { catalog: [moved], entry: "I7" }), null);
  assert.equal(give({}, {}, { catalog: [moved], entry: "I1" }), undefined);
});

const night = (gives: any[], o: any = {}) => rule.night!(makeCtx({
  catalog: o.catalog ?? [flower],
  players: o.players ?? [{ ref: "m", x: 0, y: 0 }, { ref: "t", x: 5, y: 5, hearts: 2 }],
  today: { gives, pickups: [], moves: [] },
} as any)) as any[];

test("706.2: a living player given a Flower by another player gets 1 heart back that night", () => {
  const out = night([{ giver: "m", entry: "I1", to: { player: "t" } }]);
  assert.deepEqual(out, [effects.heal("t", 1)]);
  for (const e of out) assert.equal(validateEffect(e), null);
});
test("706.2: one heart for each Flower given to them that day", () => {
  const players = [{ ref: "m", x: 0, y: 0 }, { ref: "n", x: 1, y: 1 }, { ref: "t", x: 5, y: 5, hearts: 1 }];
  const out = night([{ giver: "m", entry: "I1", to: { player: "t" } }, { giver: "n", entry: "I1", to: { player: "t" } }], { players });
  assert.deepEqual(out, [effects.heal("t", 1), effects.heal("t", 1)]);
  for (const e of out) assert.equal(validateEffect(e), null);
});
test("706.2: nothing for a dead player or a Ghost, another item, a creature give, or no Flower in the catalog", () => {
  assert.deepEqual(night([{ giver: "m", entry: "I1", to: { player: "t" } }], { players: [{ ref: "m", x: 0, y: 0 }, { ref: "t", x: 5, y: 5, state: "dead", deadDay: 1, hearts: 0 }] }), []);
  assert.deepEqual(night([{ giver: "m", entry: "I1", to: { player: "t" } }], { players: [{ ref: "m", x: 0, y: 0 }, { ref: "t", x: 5, y: 5, state: "ghost", deadDay: 1, hearts: 0 }] }), []);
  assert.deepEqual(night([{ giver: "m", entry: "I2", to: { player: "t" } }]), []);
  assert.deepEqual(night([{ giver: "m", entry: "I1", to: { creature: 3, entry: "C1" } }]), []);
  assert.deepEqual(night([{ giver: "m", entry: "I1", to: { player: "t" } }], { catalog: [] }), []);
  assert.deepEqual(night([]), []);
});

// Giving never needs a holding check here: the engine refuses a giver who holds none ("You have no Flower."), whatever the rules say.
