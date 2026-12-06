import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./618.ts";

const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const pancake = { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { hearts: 3, temper: "neutral" } };
const plain = { id: "C20", kind: "creature", name: "Plain", attrs: { hearts: 2 } };
const wisp = { id: "C21", kind: "creature", name: "Wisp", attrs: { temper: "hostile" } };
const catalog = [blob, pancake, plain, wisp];
const creature = (o: any = {}) => ({ id: 4, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false, items: {}, ...o });
const me = { ref: "m", x: 0, y: 0, z: 0 };
const ctxOf = (o: any = {}) => makeCtx({ day: 5, catalog, creatures: o.creatures ?? [creature()], players: o.players ?? [me] });
const strike = (o: any = {}) => rule.strikeCreature!(ctxOf(o), { ref: "m" } as any, o.id ?? 4) as any;
const after = (o: any = {}) => { const ctx = ctxOf(o); return rule.afterAction!(ctx, { ref: "m" } as any, { kind: "strike", creature: o.id ?? ctx.creatures[0].id } as any) as any[]; };

test("618.1: a living player next to a creature may punch it, diagonals included", () => {
  assert.equal(strike(), null);
  assert.equal(strike({ creatures: [creature({ x: 1, y: 1 })] }), null);
  assert.equal(strike({ creatures: [creature({ x: -1, y: -1 })] }), null);
});
test("618.1: not from farther away, or on another level", () => {
  assert.match(strike({ creatures: [creature({ x: 2, y: 0 })] }).error, /next to it/);
  assert.match(strike({ creatures: [creature({ z: 1 })] }).error, /next to it/);
});
test("618.1 (P65): any creature can be punched, hostile or not, but not one that isn't on the board", () => {
  assert.equal(strike({ creatures: [creature({ entry: "C12" })] }), null);
  assert.equal(strike({ creatures: [creature({ entry: "C20" })] }), null);
  assert.match(strike({ id: 99 }).error, /isn't on the board/);
});
test("618.1 (P65): a punch at a neutral creature takes 1 heart", () => {
  const out = after({ creatures: [creature({ entry: "C12" })] });
  assert.deepEqual(out, [effects.hurt(4, 1)]);
  assert.equal(validateEffect(out[0]), null);
});
test("618.1 (P65, dormant): punching a player and the once-a-day limit do nothing: every punch next to a creature is allowed", () => {
  const ctx = ctxOf();
  assert.equal(rule.strikeCreature!(ctx, { ref: "m" } as any, 4), null);
  assert.equal(rule.strikeCreature!(ctx, { ref: "m" } as any, 4), null);
  assert.equal((rule as any).giveHeart, undefined);
});
test("618.1: not by a dead player or a Ghost, and not by someone who isn't a player", () => {
  assert.equal(strike({ players: [{ ...me, state: "dead", hearts: 0, deadDay: 1 }] }).status, 403);
  assert.match(strike({ players: [{ ...me, state: "ghost", hearts: 0, deadDay: 1 }] }).error, /living player/);
  assert.match(rule.strikeCreature!(ctxOf(), { ref: "nobody" } as any, 4)!.error, /living player/);
});
test("618.1 and 601.2: a strike takes 1 heart", () => {
  assert.deepEqual(after(), [effects.hurt(4, 1)]);
  assert.deepEqual(after({ creatures: [creature({ hearts: 2 })] }), [effects.hurt(4, 1)]);   // 2 -> 1 is allowed
  assert.equal(validateEffect(effects.hurt(4, 1)), null);
});
test("618.1 and 601.2: a hostile creature with no hearts in the catalog loses none", () => {
  assert.deepEqual(after({ creatures: [creature({ entry: "C21", hearts: null })] }), []);
});
const flankers = [me, { ref: "n", x: 2, y: 0, z: 0 }];
test("618.2 (P54): unflanked, a strike never takes a creature's last heart: it stays at 1", () => {
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })] }), []);
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })], players: [me, { ref: "n", x: 1, y: 1, z: 0 }] }), []);   // two players on the same side don't flank
});
test("618.2 (P54): flanked by two living players on opposite sides, a strike can take the last heart", () => {
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })], players: flankers }), [effects.hurt(4, 1)]);
  assert.deepEqual(after({ creatures: [creature({ hearts: 1, x: 1, y: 1 })], players: [me, { ref: "n", x: 2, y: 2, z: 0 }] }), [effects.hurt(4, 1)]);   // a diagonal line through it
});
test("618.2 (P54): a flanker who is not living, or on another level, does not flank", () => {
  const dead = [me, { ...flankers[1], state: "dead", hearts: 0, deadDay: 1 }];
  const above = [me, { ...flankers[1], z: 1 }];
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })], players: dead }), []);
  assert.deepEqual(after({ creatures: [creature({ hearts: 1 })], players: above }), []);
});
test("618.1: no other action is this rule's", () => {
  assert.deepEqual(rule.afterAction!(ctxOf(), { ref: "m" } as any, { kind: "move", to: { x: 1, y: 1, z: 0 } } as any), []);
  assert.deepEqual(rule.afterAction!(ctxOf(), { ref: "m" } as any, { kind: "give_creature", creature: 4, entry: "I1" } as any), []);
});
