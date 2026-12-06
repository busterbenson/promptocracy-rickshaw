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
const struckBy = (ref: string, to: any) => ({ striker: ref, to });
const withToday = (strikes: any[], o: any = {}) => makeCtx({ day: 5, catalog, creatures: o.creatures ?? [creature()], players: o.players ?? [me, other], today: { gives: [], pickups: [], moves: [], strikes } });
const other = { ref: "o", x: 0, y: 1, z: 0, hearts: 3 };
const punch = (ctx: any, ref = "m", target = "o") => rule.strikePlayer!(ctx, { ref } as any, target) as any;
test("618.1 (P65): a living player next to another living player may punch them, diagonals included", () => {
  assert.equal(punch(withToday([])), null);
  assert.equal(punch(withToday([], { players: [me, { ...other, x: 1, y: 1 }] })), null);
  assert.equal(punch(withToday([], { players: [me, { ...other, x: -1, y: -1 }] })), null);
});
test("618.1 (P65): not from farther away, on another level, at someone not living, or by someone not living", () => {
  assert.match(punch(withToday([], { players: [me, { ...other, x: 2, y: 0 }] })).error, /next to them/);
  assert.match(punch(withToday([], { players: [me, { ...other, z: 1 }] })).error, /next to them/);
  assert.match(punch(withToday([], { players: [me, { ...other, state: "dead", hearts: 0, deadDay: 1 }] })).error, /another living player/);
  assert.match(punch(withToday([], { players: [me, { ...other, state: "ghost", hearts: 0, deadDay: 1 }] })).error, /another living player/);
  assert.equal(punch(withToday([], { players: [{ ...me, state: "dead", hearts: 0, deadDay: 1 }, other] })).status, 403);
  assert.equal(punch(withToday([]), "nobody").status, 403);
  assert.match(punch(withToday([]), "m", "nobody").error, /another living player/);
  assert.match(punch(withToday([]), "m", "m").error, /next to them/);   // never yourself
});
test("618.1 (P65): you can punch once a day: a punch at a player, or at a creature, uses it", () => {
  assert.match(punch(withToday([struckBy("m", { player: "o" })])).error, /once a day/);
  assert.match(punch(withToday([struckBy("m", { creature: 4, entry: "C1" })])).error, /once a day/);
  assert.match(rule.strikeCreature!(withToday([struckBy("m", { player: "o" })]), { ref: "m" } as any, 4)!.error, /once a day/);
  assert.match(rule.strikeCreature!(withToday([struckBy("m", { creature: 4, entry: "C1" })]), { ref: "m" } as any, 4)!.error, /once a day/);
  assert.equal(rule.strikeCreature!(withToday([]), { ref: "m" } as any, 4), null);
});
test("618.1 (P65): another player's punch, or none today (the day's record empty again), does not use yours", () => {
  assert.equal(punch(withToday([struckBy("o", { player: "m" })])), null);
  assert.equal(rule.strikeCreature!(withToday([struckBy("o", { creature: 4, entry: "C1" })]), { ref: "m" } as any, 4), null);
  assert.match(punch(withToday([struckBy("o", { player: "m" })]), "o", "m").error, /once a day/);   // o has punched today, so o is refused
});
test("618.1 (P65): a punch at a player takes 1 heart from that player, even their last (601.3)", () => {
  const out = rule.afterAction!(withToday([]), { ref: "m" } as any, { kind: "strike_player", target: "o" } as any) as any[];
  assert.deepEqual(out, [effects.hurtPlayer("o", 1)]);
  assert.equal(validateEffect(out[0]), null);
  const last = rule.afterAction!(withToday([], { players: [me, { ...other, hearts: 1 }] }), { ref: "m" } as any, { kind: "strike_player", target: "o" } as any) as any[];
  assert.deepEqual(last, [effects.hurtPlayer("o", 1)]);   // 618.2 protects a creature's last heart, not a player's
  assert.deepEqual(rule.afterAction!(withToday([]), { ref: "m" } as any, { kind: "strike_player" } as any), []);
});
test("618.1 (P65): 618.2's flanking does not apply to a player: a lone puncher takes a player's last heart", () => {
  assert.deepEqual(rule.afterAction!(withToday([], { players: [me, { ...other, hearts: 1 }] }), { ref: "m" } as any, { kind: "strike_player", target: "o" } as any), [effects.hurtPlayer("o", 1)]);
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
