import { test } from "node:test";
import assert from "node:assert/strict";
import { assembleRules, loadGame, makeCtx } from "promptocracy/engine/testing";
import rule from "./526.ts";

const { modules } = await loadGame(import.meta.url);
const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const hill = { id: "T4", kind: "tile", name: "Grassy Hill", madeBy: "W23", attrs: {} };

const player = { ref: "a", x: 20, y: 20, z: 0, state: "living", hearts: 3, items: {} };
// (20,20) water 0 hills; (21,20) hill with no count (1); (22,20) hill, 2 hills; (23,20) hill, 3 hills; (24,20) hill, 4 hills; (20,21) grass; (25,20) grass with 3 recorded hills
const tiles = [
  { x: 20, y: 20, z: 0, entry: "T3" },
  { x: 21, y: 20, z: 0, entry: "T4" },
  { x: 22, y: 20, z: 0, entry: "T4", hills: 2 },
  { x: 23, y: 20, z: 0, entry: "T4", hills: 3 },
  { x: 24, y: 20, z: 0, entry: "T4", hills: 4 },
  { x: 20, y: 21, z: 0, entry: "T1" },
  { x: 25, y: 20, z: 0, entry: "T1", hills: 3 },
];
const base = (o: any = {}) => makeCtx({ day: 13, catalog: [grass, water, hill], players: [player], tiles, ...o }) as any;
const ask = (o: any, to: any) => rule.actionAllowed!(base(o), { ref: "a" } as any, { kind: "move", to } as any);
const at = (x: number, y: number) => ({ x, y, z: 0 });
const fromTile = (x: number, y: number) => ({ players: [{ ...player, x, y }] });

test("526.1, 526.2: a move onto a hilly tile at most 1 above or below the tile you move from is allowed", () => {
  assert.equal(ask({}, at(21, 20)), null, "from flat ground (0) onto a hill with no count (1)");
  assert.equal(ask(fromTile(21, 20), at(22, 20)), null, "from 1 hill to 2");
  assert.equal(ask(fromTile(23, 20), at(22, 20)), null, "from 3 hills down to 2");
  assert.equal(ask(fromTile(22, 20), at(22, 20)), null, "same height");
});

test("526.1, 526.2: a move onto a hilly tile more than 1 above or below the tile you move from is refused, using the recorded count", () => {
  const up = ask({}, at(22, 20)) as any;
  assert.match(up.error, /526\.1/);
  assert.equal(up.status, 409);
  assert.ok(ask(fromTile(21, 20), at(23, 20)), "1 to 3 is 2 up");
  assert.ok(ask(fromTile(24, 20), at(22, 20)), "4 to 2 is 2 down");
  assert.ok(ask({}, at(25, 20)), "flat ground to a Grass tile with 3 recorded hills");
});

test("526.1: a move onto a tile that is not hilly is not this rule's to refuse, however high the tile you leave", () => {
  assert.equal(ask(fromTile(24, 20), at(20, 21)), null);
  assert.equal(ask(fromTile(24, 20), at(20, 20)), null);
});

test("526.1: a creature's step is held to the same limit by stepAllowed", () => {
  const creature = (x: number, y: number) => ({ id: 3, entry: "C1", x, y, z: 0, hearts: null, resting: false });
  const step = (x: number, y: number, to: any) => rule.stepAllowed!(base(), creature(x, y) as any, to);
  assert.equal(step(20, 20, at(21, 20)), null);
  assert.equal(step(21, 20, at(22, 20)), null);
  const refused = step(20, 20, at(22, 20)) as any;
  assert.match(refused.error, /526\.1/);
  assert.equal(step(24, 20, at(20, 21)), null, "down onto flat ground");
});

test("526.1: ctx.mayStep, with the game's rules, says whether a creature may step: false onto a hill too steep, true otherwise", () => {
  const ctx = makeCtx({ day: 13, catalog: [grass, water, hill], players: [player], tiles, modules: [rule],
    creatures: [{ id: 3, entry: "C1", x: 20, y: 20, z: 0, hearts: null, resting: false }] }) as any;
  assert.equal(ctx.mayStep(3, at(21, 20)), true);
  assert.equal(ctx.mayStep(3, at(22, 20)), false);
  assert.equal(ctx.mayStep({ id: 3, entry: "C1", x: 21, y: 20, z: 0 }, at(22, 20)), true, "a creature as it would stand after its earlier steps");
});

test("526: with the Grassy Hill (W23) absent from the catalog, the rule does nothing (703.4)", () => {
  assert.equal(ask({ catalog: [grass, water] }, at(22, 20)), null);
  assert.equal(rule.stepAllowed!(base({ catalog: [grass, water] }), { id: 3, entry: "C1", x: 20, y: 20, z: 0 } as any, at(22, 20)), null);
});

test("526: nothing for other actions", () => {
  assert.equal(rule.actionAllowed!(base(), { ref: "a" } as any, { kind: "propose" } as any), null);
  assert.equal(rule.actionAllowed!(base(), { ref: "nobody" } as any, { kind: "move", to: at(22, 20) } as any), null, "an unknown actor is the other rules' to refuse");
});

test("526: the game's rules assemble with the rule's two hooks", () => {
  assert.deepEqual(Object.keys(rule).filter((k) => k !== "rule").sort(), ["actionAllowed", "stepAllowed"]);
  assert.doesNotThrow(() => assembleRules(modules));
});
