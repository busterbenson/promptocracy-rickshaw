import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./524.ts";

const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const stinky = { id: "T2", kind: "tile", name: "Stinky Square", madeBy: "W5", attrs: { stinky: true } };
const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const hill = { id: "T4", kind: "tile", name: "Grassy Hill", madeBy: "W23", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3 } };
const flashlight = { id: "I10", kind: "item", name: "Flashlight", madeBy: "W16", attrs: {} };
const catalog = [blob, grass, stinky, water, hill];

const player = (items: any = {}) => ({ ref: "a", x: 19, y: 20, z: 0, state: "living", hearts: 3, items });
/** A board whose dice roll the numbers in rolls, over and over. */
const ctxOf = (o: any, rolls: number[]) => {
  let i = 0;
  return { ...makeCtx({ day: 13, catalog, players: [player()], ...o }), rng: () => rolls[i++ % rolls.length] };
};
const move = (to: any = { x: 20, y: 20, z: 0 }) => ({ kind: "move", to }) as any;
const run = (o: any = {}, rolls: number[] = [0]) => rule.afterAction!(ctxOf(o, rolls) as any, { ref: "a" } as any, move()) as any[];
const sorted = (fx: any[]) => fx.map((e) => ({ ...e, tiles: [...e.tiles].sort((p: any, q: any) => p.x - q.x || p.y - q.y) }));

// (23, 20) is a charted Grassy Hill, just outside the tiles a move to (20, 20) charts; (22, 19), (22, 20) and (22, 21) are next to it.
const hillNext = [{ x: 23, y: 20, z: 0, entry: "T4" }];
const three = (entry: string, hills?: number) => [
  { x: 22, y: 19, z: 0, entry, ...(hills === undefined ? {} : { hills }) },
  { x: 22, y: 20, z: 0, entry, ...(hills === undefined ? {} : { hills }) },
  { x: 22, y: 21, z: 0, entry, ...(hills === undefined ? {} : { hills }) },
];

test("524.1, 524.2: a new tile picked as Grass next to a charted hill comes with hills: it is charted a Grassy Hill with the same number as its neighbour on a roll of 50% or more", () => {
  // 0.9: not the 25% neighbour roll; 0.1: the first tile entry, Grass (T1); 0.7: the same number of hills (not the 50% for 1 higher). The hill (23, 20) has no recorded count: 1 hill (523.3).
  const fx = sorted(run({ tiles: hillNext }, [0.9, 0.1, 0.7]));
  assert.deepEqual(fx, [{ type: "chart", tiles: three("T4", 1) }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("524.1: on a roll under 50% the new Grass tile comes with hills stacked 1 higher than its highest hilly neighbour", () => {
  const fx = sorted(run({ tiles: hillNext }, [0.9, 0.1, 0.2]));
  assert.deepEqual(fx, [{ type: "chart", tiles: three("T4", 2) }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("524.1, 523.3: the highest charted hilly neighbour sets the height: a recorded count counts, a Grassy Hill with none is 1, a tile with 0 hills is not hilly", () => {
  const tiles = [{ x: 23, y: 20, z: 0, entry: "T4", hills: 4 }, { x: 23, y: 19, z: 0, entry: "T4" }, { x: 21, y: 20, z: 0, entry: "T1", hills: 0 }];
  const same = sorted(run({ tiles }, [0.9, 0.1, 0.7]));
  assert.deepEqual(same.map((e: any) => e.tiles.map((t: any) => t.hills)), [[4, 4, 4]], "the same as the highest (4), not the 1 of the hill with no count");
  const higher = sorted(run({ tiles }, [0.9, 0.1, 0.2]));
  assert.deepEqual(higher.map((e: any) => e.tiles.map((t: any) => t.hills)), [[5, 5, 5]], "1 higher than the highest");
  for (const e of [...same, ...higher]) assert.equal(validateEffect(e), null);
  assert.deepEqual(run({ tiles: [{ x: 23, y: 20, z: 0, entry: "T4", hills: 0 }] }, [0.9, 0.1, 0.2]), [], "a neighbour with 0 hills is not hilly");
});

test("524.2: hills never go past the most the game records (20)", () => {
  const fx = sorted(run({ tiles: [{ x: 23, y: 20, z: 0, entry: "T4", hills: 20 }] }, [0.9, 0.1, 0.2]));
  assert.deepEqual(fx.map((e: any) => e.tiles.map((t: any) => t.hills)), [[20, 20, 20]]);
  assert.equal(validateEffect(fx[0]), null);
});

test("524.3: when 522.1's 25% roll lands, the new tile takes its hilly neighbour's type", () => {
  const fx = sorted(run({ tiles: hillNext }, [0]));
  assert.deepEqual(fx, [{ type: "chart", tiles: three("T4") }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("527.1, 523.1: a new tile picked as a Stinky Square or Water gets no hills", () => {
  const stinkyFx = sorted(run({ tiles: hillNext }, [0.9, 0.3]));
  assert.deepEqual(stinkyFx, [{ type: "chart", tiles: three("T2") }]);
  assert.equal(validateEffect(stinkyFx[0]), null);
  const waterFx = sorted(run({ tiles: hillNext }, [0.9, 0.6]));
  assert.deepEqual(waterFx, [{ type: "chart", tiles: three("T3") }]);
  assert.equal(validateEffect(waterFx[0]), null);
});

test("524.2: a new tile with no charted hilly neighbour is left to 504.3 and 522", () => {
  assert.deepEqual(run({ tiles: [{ x: 23, y: 20, z: 0, entry: "T1" }] }, [0.9, 0.1]), [], "a Grass neighbour is not hilly");
  assert.deepEqual(run({ tiles: [{ x: 23, y: 20, z: 1, entry: "T4" }] }, [0]), [], "a hill on another level is not a neighbour");
  assert.deepEqual(run({ tiles: [{ x: 30, y: 30, z: 0, entry: "T4" }] }, [0]), [], "a hill far away is not a neighbour");
});

test("524.2: a tile already charted is not charted again", () => {
  const tiles = [...hillNext, { x: 22, y: 20, z: 0, entry: "T1" }];
  const fx = sorted(run({ tiles }, [0.9, 0.1, 0.7]));
  assert.deepEqual(fx, [{ type: "chart", tiles: [{ x: 22, y: 19, z: 0, entry: "T4", hills: 1 }, { x: 22, y: 21, z: 0, entry: "T4", hills: 1 }] }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("524.3: the tiles the Flashlight adds (520.2) get hills too, only for its holder", () => {
  const tiles = [{ x: 24, y: 20, z: 0, entry: "T4" }];
  const withLight = [...catalog, flashlight];
  assert.deepEqual(run({ tiles, catalog: withLight }, [0.9, 0.1, 0.7]), [], "no Flashlight: no new tile is next to (24, 20)");
  const fx = sorted(run({ tiles, catalog: withLight, players: [player({ I10: 1 })] }, [0.9, 0.1, 0.7]));
  assert.deepEqual(fx, [{ type: "chart", tiles: [
    { x: 23, y: 19, z: 0, entry: "T4", hills: 1 },
    { x: 23, y: 20, z: 0, entry: "T4", hills: 1 },
    { x: 23, y: 21, z: 0, entry: "T4", hills: 1 },
  ] }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("524: with the Grassy Hill (W23) absent from the catalog, the rule does nothing (703.4)", () => {
  assert.deepEqual(run({ tiles: hillNext, catalog: [blob, grass, stinky, water] }, [0.9, 0.1]), []);
});

test("524: nothing for other actions", () => {
  assert.deepEqual(rule.afterAction!(ctxOf({ tiles: hillNext }, [0]) as any, { ref: "a" } as any, { kind: "propose" } as any), []);
});
