import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./530.ts";

const dice = { id: "S8", kind: "structure", name: "Era Dice", madeBy: "W26", attrs: { size: { w: 2, h: 2 } } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: { w: 1, h: 1 } } };
const catalog = [shed, dice];
const player = (ref: string, x: number, y: number, score = 10, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, score, items: {} });
const diceAt = (id: number, x = 0, y = 0) => ({ id, entry: "S8", x, y, z: 0, w: 2, h: 2 });
const move = (to: any) => ({ kind: "move", to }) as any;
const seeds = Array.from({ length: 24 }, (_, i) => `s${i}`);

const roll = (o: any, ref = "a", to = { x: 2, y: 0, z: 0 }) =>
  rule.afterAction!(makeCtx({ day: 13, catalog, players: [player("a", 3, 0)], structures: [diceAt(7)], ...o }), { ref } as any, move(to)) as any[];

const good = (player: string) => ({ type: "points", player, delta: 5, reason: "a good roll of the Era Dice" });
const bad = (player: string, n = 5) => ({ type: "points", player, delta: -n, reason: "a bad roll of the Era Dice" });

/** The outcomes a dice with this id gives over many rolls: its hidden nature, seen from outside. */
const outcomes = (id: number) => {
  const got = new Set<number>();
  for (const seed of seeds) {
    const out = roll({ seed, structures: [diceAt(id)] });
    got.add(out.length === 2 ? out[0].delta : 0);
  }
  return [...got].sort().join(",");
};

test("530.1, 530.2: a living player's move next to the dice rolls it: one outcome, and the dice leaves the board", () => {
  for (const to of [{ x: 2, y: 0, z: 0 }, { x: -1, y: -1, z: 0 }, { x: 2, y: 2, z: 0 }, { x: 0, y: -1, z: 0 }, { x: 1, y: 2, z: 0 }]) {
    const out = roll({}, "a", to);
    assert.equal(out.length, 2, JSON.stringify(to));
    for (const e of out) assert.equal(validateEffect(e), null);
    assert.ok([JSON.stringify(good("a")), JSON.stringify(bad("a"))].includes(JSON.stringify(out[0])));
    assert.equal(out[1].type, "remove");
    assert.equal(out[1].target.structure, 7);
  }
});

test("530.3, 529.3: each dice has one hidden nature: all bad, mixed or all good, the same every roll, and all three come up", () => {
  const natures = new Set<string>();
  for (let id = 1; id <= 30; id++) {
    const o = outcomes(id);
    assert.ok(["-5", "5", "-5,5"].includes(o), `dice ${id}: ${o}`);
    natures.add(o);
    assert.equal(outcomes(id), o, "the same dice keeps its nature");
  }
  assert.deepEqual([...natures].sort(), ["-5", "-5,5", "5"]);
});

test("530.3: a bad roll never takes a score below 0", () => {
  let badId = 0;
  for (let id = 1; id <= 30 && !badId; id++) if (outcomes(id) === "-5") badId = id;
  assert.ok(badId);
  const low = roll({ players: [player("a", 3, 0, 3)], structures: [diceAt(badId)] });
  assert.deepEqual(low[0], bad("a", 3));
  assert.equal(validateEffect(low[0]), null);
  const zero = roll({ players: [player("a", 3, 0, 0)], structures: [diceAt(badId)] });
  assert.equal(zero.length, 1);
  assert.equal(zero[0].type, "remove");
  assert.equal(validateEffect(zero[0]), null);
});

test("530.1: a good roll gives 5 points", () => {
  let goodId = 0;
  for (let id = 1; id <= 30 && !goodId; id++) if (outcomes(id) === "5") goodId = id;
  assert.ok(goodId);
  const out = roll({ structures: [diceAt(goodId)] });
  assert.deepEqual(out[0], good("a"));
  assert.equal(validateEffect(out[0]), null);
});

test("530.2: a move onto the dice, two steps away, on another level, a Ghost's or dead player's move, or another action rolls nothing", () => {
  assert.deepEqual(roll({}, "a", { x: 1, y: 1, z: 0 }), []);
  assert.deepEqual(roll({}, "a", { x: 3, y: 0, z: 0 }), []);
  assert.deepEqual(roll({}, "a", { x: 2, y: 0, z: 1 }), []);
  assert.deepEqual(roll({ players: [player("g", 3, 0, 10, "ghost")] }, "g"), []);
  assert.deepEqual(roll({ players: [player("d", 3, 0, 10, "dead")] }, "d"), []);
  const ctx = makeCtx({ day: 13, catalog, players: [player("a", 2, 0)], structures: [diceAt(7)] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "give_creature", creature: 1, entry: "I1" } as any), []);
});

test("530.2: next to another structure is not next to the dice", () => {
  assert.deepEqual(roll({ structures: [{ id: 8, entry: "S9", x: 0, y: 0, z: 0, w: 1, h: 1 }] }, "a", { x: 1, y: 0, z: 0 }), []);
});

test("703.4: with no Era Dice in the catalog or on the board, nothing happens", () => {
  assert.deepEqual(roll({ catalog: [shed] }), []);
  assert.deepEqual(roll({ structures: [] }), []);
});
