import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./522.ts";

const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3 } };
const flashlight = { id: "I10", kind: "item", name: "Flashlight", madeBy: "W16", attrs: {} };

const player = (items: any = {}) => ({ ref: "a", x: 19, y: 20, z: 0, state: "living", hearts: 3, items });
/** A board where the dice always roll r. */
const ctxOf = (o: any, r: number) => ({ ...makeCtx({ day: 10, catalog: [blob, grass, water], players: [player()], ...o }), rng: () => r });
const move = (to: any = { x: 20, y: 20, z: 0 }) => ({ kind: "move", to }) as any;
const run = (o: any = {}, r = 0) => rule.afterAction!(ctxOf(o, r) as any, { ref: "a" } as any, move()) as any[];
const sorted = (fx: any[]) => fx.map((e) => ({ ...e, tiles: [...e.tiles].sort((p: any, q: any) => p.x - q.x || p.y - q.y) }));

// (23, 20) is charted Water, just outside the tiles a move to (20, 20) charts; (22, 19), (22, 20) and (22, 21) are next to it.
const waterNext = [{ x: 23, y: 20, z: 0, entry: "T3" }];

test("522.1: when the 25% roll lands, each new tile next to a charted tile takes its type", () => {
  const fx = sorted(run({ tiles: waterNext }, 0));
  assert.deepEqual(fx, [{ type: "chart", tiles: [
    { x: 22, y: 19, z: 0, entry: "T3" },
    { x: 22, y: 20, z: 0, entry: "T3" },
    { x: 22, y: 21, z: 0, entry: "T3" },
  ] }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("522.1: the other 75%, nothing changes and 504.3's random pick stands", () => {
  assert.deepEqual(run({ tiles: waterNext }, 0.25), []);
  assert.deepEqual(run({ tiles: waterNext }, 0.9), []);
});

test("522.2: a new tile with no charted neighbour of a type is left to 504.3", () => {
  assert.deepEqual(run({ tiles: [{ x: 23, y: 20, z: 0 }] }, 0), [], "a blank neighbour has no type");
  assert.deepEqual(run({ tiles: [{ x: 23, y: 20, z: 1, entry: "T3" }] }, 0), [], "a tile on another level is not a neighbour");
  assert.deepEqual(run({ tiles: [{ x: 30, y: 30, z: 0, entry: "T3" }] }, 0), []);
});

test("522.2: a tile already charted is not charted again", () => {
  const tiles = [...waterNext, { x: 22, y: 20, z: 0, entry: "T1" }];
  const fx = sorted(run({ tiles }, 0));
  assert.ok(!fx[0].tiles.some((t: any) => t.x === 22 && t.y === 20));
  assert.equal(validateEffect(fx[0]), null);
});

test("522: with Water (W17) absent from the catalog, a Water tile has no type the rule can copy", () => {
  assert.deepEqual(run({ tiles: waterNext, catalog: [blob, grass] }, 0), []);
  assert.deepEqual(run({ tiles: waterNext, catalog: [blob] }, 0), [], "no tile entries at all: nothing");
});

test("522: any tile entry clusters, not only Water", () => {
  const fx = sorted(run({ tiles: [{ x: 23, y: 20, z: 0, entry: "T1" }], catalog: [blob, grass] }, 0));
  assert.deepEqual(fx, [{ type: "chart", tiles: [
    { x: 22, y: 19, z: 0, entry: "T1" },
    { x: 22, y: 20, z: 0, entry: "T1" },
    { x: 22, y: 21, z: 0, entry: "T1" },
  ] }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("522.2: the tiles the Flashlight adds (520.2) cluster too, only for its holder", () => {
  const tiles = [{ x: 24, y: 20, z: 0, entry: "T3" }];
  const catalog = [blob, grass, water, flashlight];
  assert.deepEqual(run({ tiles, catalog }, 0), [], "no Flashlight: no new tile is next to (24, 20)");
  const fx = sorted(run({ tiles, catalog, players: [player({ I10: 1 })] }, 0));
  assert.deepEqual(fx, [{ type: "chart", tiles: [
    { x: 23, y: 19, z: 0, entry: "T3" },
    { x: 23, y: 20, z: 0, entry: "T3" },
    { x: 23, y: 21, z: 0, entry: "T3" },
  ] }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("522: nothing for other actions", () => {
  assert.deepEqual(rule.afterAction!(ctxOf({ tiles: waterNext }, 0) as any, { ref: "a" } as any, { kind: "propose" } as any), []);
});
