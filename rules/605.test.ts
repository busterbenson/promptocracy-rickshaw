import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { canBeDefeated } from "./605.ts";

const blob = { x: 0, y: 0, z: 0 };
const p = (ref: string, x: number, y: number, o: any = {}) => ({ ref, x, y, z: 0, state: "living", ...o });
const ok = (players: any[], c: any = blob) => canBeDefeated(makeCtx({ players }) as any, c);

test("605.1: two living players next to it on opposite sides, in a straight line, can defeat it", () => {
  assert.equal(ok([p("a", 1, 0), p("b", -1, 0)]), true); // east and west
  assert.equal(ok([p("a", 0, 1), p("b", 0, -1)]), true); // north and south
  assert.equal(ok([p("a", 1, 1), p("b", -1, -1)]), true); // a diagonal line
  assert.equal(ok([p("a", -1, 1), p("b", 1, -1)]), true); // the other diagonal
});
test("605.1: a creature elsewhere on the board is checked around its own tile", () => {
  assert.equal(ok([p("a", 6, 5), p("b", 4, 5)], { x: 5, y: 5, z: 0 }), true);
  assert.equal(ok([p("a", 1, 0), p("b", -1, 0)], { x: 5, y: 5, z: 0 }), false);
});
test("605.1: not when the two are next to it but not opposite each other", () => {
  assert.equal(ok([p("a", 1, 0), p("b", 0, 1)]), false);
  assert.equal(ok([p("a", 1, 1), p("b", -1, 0)]), false);
});
test("605.1: not with one player, or when one of the two is not next to it", () => {
  assert.equal(ok([p("a", 1, 0)]), false);
  assert.equal(ok([p("a", 2, 0), p("b", -2, 0)]), false);
  assert.equal(ok([p("a", 1, 0), p("b", -2, 0)]), false);
  assert.equal(ok([]), false);
});
test("605.1: only living players count: a dead player or a Ghost doesn't (603.1)", () => {
  assert.equal(ok([p("a", 1, 0), p("b", -1, 0, { state: "dead", deadDay: 1 })]), false);
  assert.equal(ok([p("a", 1, 0), p("b", -1, 0, { state: "ghost", deadDay: 1 })]), false);
});
test("605.1: a player on another level is not next to it", () => {
  assert.equal(ok([p("a", 1, 0), p("b", -1, 0, { z: 1 })]), false);
});
test("605: the module acts only after an action (605.2), never at night or on whether an action may happen", () => {
  assert.equal(rule.rule, 605);
  assert.equal(rule.night, undefined);
  assert.equal(rule.actionAllowed, undefined);
});

// 605.2: points for the living players next to a hostile creature when it dies.
const flowerEntry = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const hostile = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const neutral = { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { hearts: 3, temper: "neutral" } };
const heartless = { id: "C21", kind: "creature", name: "Wisp", attrs: { temper: "hostile" } };
const catalog = [flowerEntry, hostile, neutral, heartless];
const cr = (o: any = {}) => ({ id: 4, entry: "C1", x: 0, y: 0, z: 0, hearts: 1, resting: false, items: {}, ...o });
const flankers = [p("a", 1, 0), p("b", -1, 0)];
const after = (action: any, o: any = {}) =>
  rule.afterAction!(makeCtx({ day: 5, catalog: o.catalog ?? catalog, creatures: o.creatures ?? [cr()], players: o.players ?? flankers }) as any, { ref: "a" } as any, action) as any[];
const strike = { kind: "strike", creature: 4 };
const feed = { kind: "give_creature", creature: 4, entry: "I1" };
const pts = (player: string) => ({ type: "points", player, delta: 3, reason: "next to a hostile creature when it died (605.2)" });

test("605.2: a punch that takes a flanked hostile creature's last heart gives each living player next to it 3 points", () => {
  const out = after(strike);
  assert.deepEqual(out, [pts("a"), pts("b")]);
  for (const e of out) assert.equal(validateEffect(e), null);
});
test("605.2: so does a Flower (W4) that takes its last heart (609.1)", () => {
  assert.deepEqual(after(feed), [pts("a"), pts("b")]);
  assert.deepEqual(after({ ...feed, creature: cr() }), [pts("a"), pts("b")]);   // the creature handed whole
});
test("605.2: every living player next to it scores, not only the two flankers; a player farther off, or not living, doesn't", () => {
  const players = [...flankers, p("c", 1, 1), p("d", 2, 0), p("e", 0, 1, { state: "dead", deadDay: 1 }), p("f", 0, -1, { state: "ghost", deadDay: 1 }), p("g", 0, 1, { z: 1 })];
  assert.deepEqual(after(strike, { players }), [pts("a"), pts("b"), pts("c")]);
});
test("605.1 excepts a punch (618.1, ruling 12-08): a lone punch at a 1-heart hostile creature kills it, and the players next to it score", () => {
  assert.deepEqual(after(strike, { players: [p("a", 1, 0)] }), [pts("a")]);                         // one player, nobody flanks
  assert.deepEqual(after(strike, { players: [p("a", 1, 0), p("b", 0, 1)] }), [pts("a"), pts("b")]);   // two on adjacent sides: not a flank, still dies
  assert.deepEqual(after(strike, { players: [p("a", 1, 0), p("b", 0, 1), p("c", 1, 1)] }), [pts("a"), pts("b"), pts("c")]);
});
test("605.2: nothing while the creature doesn't die: more than 1 heart left", () => {
  assert.deepEqual(after(strike, { creatures: [cr({ hearts: 2 })] }), []);
  assert.deepEqual(after(strike, { creatures: [cr({ hearts: 2 })], players: [p("a", 1, 0)] }), []);
});
test("605.1 still holds for a Flower (609.1): unflanked, a Flower at 1 heart kills nothing and scores nothing", () => {
  assert.deepEqual(after(feed, { players: [p("a", 1, 0)] }), []);
  assert.deepEqual(after(feed, { players: [p("a", 1, 0), p("b", 0, 1)] }), []);
  assert.deepEqual(after(feed, { players: [p("a", 1, 0), p("b", -1, 0)] }), [pts("a"), pts("b")]);   // flanked, it does
});
test("605.2: nothing for a neutral creature, or one with no hearts in the catalog (601.2)", () => {
  assert.deepEqual(after(strike, { creatures: [cr({ entry: "C12" })] }), []);
  assert.deepEqual(after(strike, { creatures: [cr({ entry: "C21", hearts: null })] }), []);
});
test("605.2: a give of another item, or a Flower with no Flower in the catalog, kills nothing", () => {
  assert.deepEqual(after({ ...feed, entry: "I2" }), []);
  assert.deepEqual(after(feed, { catalog: [hostile] }), []);
});
test("605.2: other actions, and a creature not on the board, are not this rule's", () => {
  assert.deepEqual(after({ kind: "move", to: { x: 1, y: 1, z: 0 } }), []);
  assert.deepEqual(after({ kind: "strike_player", target: "b" }), []);
  assert.deepEqual(after({ kind: "strike", creature: 99 }), []);
});
