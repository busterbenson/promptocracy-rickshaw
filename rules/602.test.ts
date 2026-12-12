import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, island } from "promptocracy/engine/testing";
import { effects } from "promptocracy/engine";
import { validateEffect } from "promptocracy/engine/testing";
import rule, { moonOf } from "./602.ts";
import rule601 from "./601.ts";
import rule608 from "./608.ts";

const catalog = [{ id: "C1", kind: "creature", attrs: { temper: "hostile", hearts: 3 } }, { id: "C2", kind: "creature", attrs: { temper: "neutral", hearts: 3 } }];
const at = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, state });
const NEW = 100; // the id the creature that appears tonight gets (602.3)
const night = (o: any, applied: number[] = []) => rule.night!(makeCtx({ day: 3, catalog, nextCreatureId: NEW, ...o }), { applied }) as any[];
// What the creatures already on the board did: leaves out tonight's new creature (602.3), which appears every night.
const old = (e: any[]) => e.filter((x) => x.type !== "appear" && x.creature !== NEW);
const dist = (a: any, b: any) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

test("602.3: a hostile creature appears every night, whether or not a proposal was applied", () => {
  const players = [at("a", -4, -4)];
  for (const applied of [[], [7]]) {
    const e = night({ players }, applied).filter((x) => x.type === "appear");
    assert.equal(e.length, 1);
    assert.equal(e[0].entry, "C1"); // never the neutral entry
  }
});
test("602.3: it appears on a charted unoccupied tile at least 4 steps from every living player (P81; the dead don't count, their tile is taken)", () => {
  const players = [at("a", 0, 0), at("b", 3, 3), at("d", -4, -4, "dead")];
  for (const seed of ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10", "s11", "s12"]) {
    const e = night({ players, seed, settings: { "creatures.appear_steps": 4 } }).find((x) => x.type === "appear");
    assert.ok(e, seed);
    assert.ok(players.filter((p) => p.state === "living").every((p) => dist(p, e.tile) >= 4), seed);
    assert.ok(!(e.tile.x === -4 && e.tile.y === -4), "the dead piece's tile is occupied");
  }
});
test("602: nothing appears when no tile qualifies, or there is no hostile entry", () => {
  const tiny = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];
  assert.deepEqual(night({ tiles: tiny, players: [at("a", 0, 0)] }), []);
  assert.deepEqual(night({ catalog: [catalog[1]], players: [at("a", 0, 0)] }), []);
});
test("602: a hostile creature steps 1 tile strictly closer, and doesn't step when already next to a living player", () => {
  const c = { id: 1, entry: "C1", x: 3, y: 3, z: 0, hearts: 3, resting: false };
  const e = old(night({ players: [at("a", 0, 0)], creatures: [c] }));
  const step = e.find((x) => x.type === "step");
  assert.ok(step && dist(step.to, { x: 0, y: 0 }) === 2 && dist(step.to, c) === 1);
  const near = old(night({ players: [at("a", 3, 2)], creatures: [c] }));
  assert.equal(near.filter((x) => x.type === "step").length, 0);
});
test("602: a creature boxed in by pieces stays; a second creature can't take the tile the first just took", () => {
  const boxed = night({ tiles: [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }], players: [at("a", 0, 0), at("d", 1, 0, "dead")], creatures: [{ id: 1, entry: "C1", x: 2, y: 0, z: 0, hearts: 3, resting: false }] });
  assert.equal(boxed.length, 0);
  const two = night({ players: [at("a", 0, 0)], creatures: [{ id: 1, entry: "C1", x: 2, y: 0, z: 0, hearts: 3, resting: false }, { id: 2, entry: "C1", x: 2, y: 1, z: 0, hearts: 3, resting: false }] });
  const steps = two.filter((x) => x.type === "step");
  assert.equal(new Set(steps.map((s) => s.to.x + "," + s.to.y)).size, steps.length);
});
test("602: ties follow the seed", () => {
  const o = { players: [at("a", 0, 0)], creatures: [{ id: 1, entry: "C1", x: 3, y: 0, z: 0, hearts: 3, resting: false }] };
  assert.deepEqual(night({ ...o, seed: "same" }), night({ ...o, seed: "same" }));
});
test("602: bites every adjacent living player by creatures.bite, then rests; the dead and Ghosts aren't chased or bitten; a resting creature does nothing", () => {
  const c = { id: 1, entry: "C1", x: 1, y: 1, z: 0, hearts: 3, resting: false };
  const e = old(night({ players: [at("a", 1, 2), at("b", 2, 1), at("d", 0, 1, "dead"), at("g", 0, 0, "ghost")], creatures: [c], settings: { "creatures.bite": 2 } }));
  assert.deepEqual(e.map((x) => x.type), ["bite", "bite", "rest"]);
  assert.deepEqual(e.filter((x) => x.type === "bite").map((x) => [x.target.player, x.hearts]), [["a", 2], ["b", 2]]);
  assert.deepEqual(old(night({ players: [at("a", 1, 2)], creatures: [{ ...c, resting: true }] })), []);
});
test("602: neutral creatures never move or bite", () => {
  assert.deepEqual(old(night({ players: [at("a", 1, 2)], creatures: [{ id: 1, entry: "C2", x: 1, y: 1, z: 0, hearts: 3, resting: false }] })), []);
});
test("602: a new creature can't bite on its first night at the default setting", () => {
  for (const seed of ["a", "b", "c", "d", "e"]) assert.equal(night({ players: [at("a", 0, 0)], seed }).filter((x) => x.type === "bite").length, 0);
});
test("602, 602.7: two creatures next to a two-heart player: the first bites them down to 1 heart, the second bites nobody and doesn't rest", () => {
  const cs = [{ id: 1, entry: "C1", x: 1, y: 1, z: 0, hearts: 3, resting: false }, { id: 2, entry: "C1", x: 1, y: 2, z: 0, hearts: 3, resting: false }];
  const e = old(night({ players: [at("a", 0, 1)].map((p) => ({ ...p, hearts: 2 })), creatures: cs, settings: { "creatures.bite": 1 } }));
  assert.deepEqual(e.map((x) => x.type + (x.creature ?? "")), ["bite", "rest1"]);
  for (const x of e) assert.equal(validateEffect(x), null);
});
test("602.7: a living player with only 1 heart left is not bitten, and the creature next to them does not rest", () => {
  const c = { id: 1, entry: "C1", x: 1, y: 1, z: 0, hearts: 3, resting: false };
  assert.deepEqual(old(night({ players: [{ ...at("a", 1, 2), hearts: 1 }], creatures: [c] })), []);
  const e = old(night({ players: [{ ...at("a", 1, 2), hearts: 1 }, { ...at("b", 2, 1), hearts: 2 }], creatures: [c], settings: { "creatures.bite": 1 } }));
  assert.deepEqual(e.map((x) => x.type), ["bite", "rest"]);
  assert.deepEqual(e.filter((x) => x.type === "bite").map((x) => [x.target.player, x.hearts]), [["b", 1]]);
  for (const x of e) assert.equal(validateEffect(x), null);
});
test("602.7: a player with 2 hearts is still bitten", () => {
  const c = { id: 1, entry: "C1", x: 1, y: 1, z: 0, hearts: 3, resting: false };
  const e = old(night({ players: [{ ...at("a", 1, 2), hearts: 2 }], creatures: [c], settings: { "creatures.bite": 1 } }));
  assert.deepEqual(e.filter((x) => x.type === "bite").map((x) => [x.target.player, x.hearts]), [["a", 1]]);
});
test("602.5: a player a rule protects from its bite is not bitten, and a creature that bit nobody does not rest", () => {
  const catalogS = [...catalog, { id: "S1", kind: "structure", name: "House", attrs: { size: { w: 2, h: 2 }, refuge: true } }];
  const c = { id: 1, entry: "C1", x: 2, y: 0, z: 0, hearts: 3, resting: false };
  const o = { catalog: catalogS, modules: [rule608], creatures: [c], structures: [{ id: 1, entry: "S1", x: 0, y: 0, w: 2, h: 2 }] };
  assert.deepEqual(old(night({ ...o, players: [at("a", 1, 0)] })), []);
  const e = old(night({ ...o, players: [at("a", 1, 0), at("b", 3, 0)] }));
  assert.deepEqual(e.filter((x) => x.type === "bite").map((x) => x.target.player), ["b"]);
  assert.deepEqual(e.map((x) => x.type), ["bite", "rest"]);
});
test("701.5: a hostile creature that is built is not placed (602.3 says where hostile ones appear); other entries are not this rule's to say", () => {
  const ctx = makeCtx({ day: 4, catalog });
  assert.equal(rule.placement!(ctx, ctx.catalog[0]), null);
  assert.equal(rule.placement!(ctx, ctx.catalog[1]), undefined);
});
test("602.5: in a 4x4 House (608 refuge) a player on any tile of it is not bitten, even from the middle, with the creature right beside them", () => {
  const catalogS = [...catalog, { id: "S1", kind: "structure", name: "House", attrs: { size: { w: 4, h: 4 }, refuge: true } }];
  const house = [{ id: 1, entry: "S1", x: 4, y: -3, z: 0, w: 4, h: 4 }];
  for (const [px, py, cx, cy] of [[5, -2, 6, -2], [4, -3, 3, -3], [7, 0, 8, 1], [6, -1, 5, -1]]) {
    const c = { id: 1, entry: "C1", x: cx, y: cy, z: 0, hearts: 3, resting: false };
    assert.deepEqual(old(night({ catalog: catalogS, modules: [rule608], creatures: [c], structures: house, players: [at("a", px, py)] })), [], `${px},${py}`);
  }
  const c = { id: 1, entry: "C1", x: 8, y: -4, z: 0, hearts: 3, resting: false };
  const e = old(night({ catalog: catalogS, modules: [rule608], creatures: [c], structures: house, players: [at("b", 9, -4)] }));
  assert.deepEqual(e.filter((x) => x.type === "bite").map((x) => x.target.player), ["b"]);
});

// 526.1 with 602.4: a hostile creature chooses its step among the tiles a rule doesn't refuse (ctx.mayStep), because its bite is planned from the tile it takes.
import rule526 from "./526.ts";
const hillEntry = { id: "T4", kind: "tile", name: "Grassy Hill", madeBy: "W23", attrs: {} };
const hillCatalog = [...catalog, hillEntry];
const steepTiles = (rows: number[][]) => rows.map(([x, y, hills]) => ({ x, y, z: 0, entry: hills > 0 ? "T4" : "T1", hills }));
const monster = { id: 1, entry: "C1", x: 0, y: 0, z: 0, hearts: null, resting: false };

test("526.1, 602.4: a hostile creature does not choose a tile too steep for it: it takes another tile as close to the player", () => {
  // The creature on flat ground (0,0); the player at (3,0); (1,0) has 3 hills (3 up), (1,1) and (1,-1) are flat: all three are 1 step closer.
  const tiles = steepTiles([[0, 0, 0], [1, 0, 3], [1, 1, 0], [1, -1, 0], [3, 0, 0]]);
  const run = (modules: any[], seed: string) => old(night({ catalog: hillCatalog, tiles, players: [at("a", 3, 0)], creatures: [monster], modules, seed }));
  let steppedOnto: string[] = [];
  for (const seed of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
    const e = run([rule526], seed);
    const step = e.find((x) => x.type === "step");
    assert.ok(step, `a step on seed ${seed}`);
    steppedOnto.push(`${step.to.x},${step.to.y}`);
  }
  assert.ok(steppedOnto.every((t) => t === "1,1" || t === "1,-1"), steppedOnto.join(" "));
  const without = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"].map((seed) => old(night({ catalog: hillCatalog, tiles, players: [at("a", 3, 0)], creatures: [monster], modules: [], seed })).find((x) => x.type === "step")).map((s: any) => `${s.to.x},${s.to.y}`);
  assert.ok(without.includes("1,0"), "with no rule refusing, the same board does step onto the hill: it is the refusal that moves the creature");
});

test("526.1, 602.4: a creature whose every closer tile is too steep stays where it is and bites nobody it is not next to", () => {
  const tiles = steepTiles([[0, 0, 0], [1, 0, 3], [1, 1, 3], [1, -1, 3], [2, 0, 0]]);
  const e = old(night({ catalog: hillCatalog, tiles, players: [at("a", 2, 0)], creatures: [monster], modules: [rule526] }));
  assert.deepEqual(e, []);
});

// 602.5's exception (Buster on P82): the heal of 601.5 comes after the bites.
const LA = "America/Los_Angeles";
const FULL = "2024-04-24T08:00:00Z";   // 1:00 am on the 24th: the night that ends the 23rd, a full-moon day in Los Angeles
const NOT_FULL = "2024-04-25T08:00:00Z";
const players = [{ ...at("a", 0, 0), hearts: 3, z: 0 }, { ...at("b", 9, 9), hearts: 3, z: 0 }, { ...at("c", -9, -9, "dead"), hearts: 0, z: 0 }, { ...at("d", 7, -7, "ghost"), hearts: 0, z: 0 }];
const biter = { id: 1, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false };
const nightOn = (now: string, o: any = {}) => rule.night!(makeCtx({ day: 3, catalog, nextCreatureId: NEW, now, settings: { "game.timezone": LA }, players, ...o }), { applied: [] }) as any[];

test("602.5 exception, 601.5: on the night that ends a full-moon day every living player is healed AFTER the last bite, and no one who is not living", () => {
  const e = old(nightOn(FULL, { creatures: [biter] }));
  const types = e.map((x) => x.type);
  assert.deepEqual(types, ["bite", "rest", "heal", "heal"]);
  assert.deepEqual(e.slice(2), [effects.heal("a", 1), effects.heal("b", 1)]);
  for (const x of e) assert.equal(validateEffect(x), null);
  assert.ok(!JSON.stringify(e.slice(2)).includes('"c"') && !JSON.stringify(e.slice(2)).includes('"d"'));
});
test("602.5 exception: on a full-moon night with no biting creature the living are still healed; on any other night nobody is", () => {
  assert.deepEqual(old(nightOn(FULL)).map((x) => x.type), ["heal", "heal"]);
  for (const now of [NOT_FULL, "2024-04-23T08:00:00Z"]) assert.deepEqual(old(nightOn(now, { creatures: [biter] })).map((x) => x.type), ["bite", "rest"]);
});
test("602.5 exception: a player a bite killed is not living when the heal comes (the engine's board skips it); a player who is not bitten is healed", () => {
  const e = old(nightOn(FULL, { creatures: [biter], players: [{ ...players[0], hearts: 2 }, players[1]], settings: { "game.timezone": LA, "creatures.bite": 2 } }));
  assert.deepEqual(e.map((x) => `${x.type}:${x.target?.player ?? x.player ?? ""}`), ["bite:a", "rest:", "heal:a", "heal:b"]);
});
test("601.5 and 602.5: rule 601 no longer heals on its own turn, and 602's moon is rule 601's moon on 400 days", () => {
  assert.equal((rule601 as any).night, undefined);
  for (let i = 0; i < 400; i++) {
    const t = Date.UTC(2026, 11, 1) + i * 86_400_000 + 37 * 60_000;
    assert.equal(moonOf(t, LA) === "full", (rule601 as any).moonCondition({ now: t, settings: { "game.timezone": LA } }), String(new Date(t)));
  }
});
