import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import { chartedAround } from "promptocracy/engine";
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

/** The entry of one new tile next to a hill, 12000 times with different dice, over the given tile entries: the dice are 0.9 (not the 25% neighbour roll), the pool's, and 0.9 (the hills roll, if Grass comes up).
 *  Grass comes with hills (the tile is charted a Grassy Hill with a hills count), so a Grass pick is told apart by its count. A Grassy Hill pick has none. */
const draw = (tiles: any[]): string[] => {
  const out: string[] = [];
  const roll = seededRoll(7);
  const target = "22,20";
  for (let i = 0; i < 12000; i++) {
    const base = makeCtx({ day: 13, catalog: [blob, ...tiles], players: [player()] });
    const charted = chartedAround(20, 20, base.settings["board.chart_radius"]).filter(([x, y]: number[]) => `${x},${y}` !== target).map(([x, y]: number[]) => ({ x, y, z: 0, entry: "T1" }));
    const dice = [0.9, roll(), 0.9];
    let n = 0;
    const ctx = { ...makeCtx({ day: 13, catalog: [blob, ...tiles], players: [player()], tiles: [...charted, ...hillNext] }), rng: () => dice[n++ % dice.length] };
    const t = (rule.afterAction!(ctx as any, { ref: "a" } as any, move()) as any[])[0].tiles[0];
    out.push(t.hills !== undefined ? "T1" : t.entry);
  }
  return out;
};

// ---- the random tile pool: all colored Grass (W28) is ONE slot, as before day 14.4 (504.3) ----
const seededRoll = (seed: number) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const COLORS = ["Red", "Jade", "Teal", "Lagoon", "Sky", "Cobalt", "Indigo", "Orchid", "Vermilion", "Apricot", "Marigold", "Mustard", "Citron", "Onyx", "Chalk", "Umber", "Buff"];
const baseTiles = [
  { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} },
  { id: "T2", kind: "tile", name: "Stinky Square", madeBy: "W5", attrs: {} },
  { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} },
  { id: "T4", kind: "tile", name: "Grassy Hill", madeBy: "W23", attrs: {} },
];
const coloredTile = (color: string, i: number) => ({ id: `T${5 + i}`, kind: "tile", name: `${color} Grass`, madeBy: "W28", attrs: {} });
/** The tile pool before day 14.4: Grass, Stinky Square, Water, Grassy Hill, Red Grass. */
const POOL_BEFORE = [...baseTiles, coloredTile("Red", 0)];
/** The tile pool now: the same four plus one colored Grass for each of the 17 colors (T5..T21). */
const POOL_NOW = [...baseTiles, ...COLORS.map(coloredTile)];
const COLORED_IDS = COLORS.map((_, i) => `T${5 + i}`);
const isColored = (id: string) => COLORED_IDS.includes(id);
const shares = (ids: string[]) => { const m: Record<string, number> = {}; for (const id of ids) m[id] = (m[id] ?? 0) + 1; return (id: string) => (m[id] ?? 0) / ids.length; };
const tolerance = 0.025;
const DRAW_PAIR = () => ({ before: draw(POOL_BEFORE), now: draw(POOL_NOW) });

test("524 pool: colored Grass counts as ONE slot: Grass, Stinky Square, Water, Grassy Hill and colored Grass are 20% each, the same as before day 14.4", () => {
  const now = shares(draw(POOL_NOW)), before = shares(draw(POOL_BEFORE));
  for (const id of ["T1", "T2", "T3", "T4"]) {
    assert.ok(Math.abs(now(id) - 0.2) < tolerance, `${id} is ${now(id).toFixed(3)}, should be 0.2`);
    assert.ok(Math.abs(now(id) - before(id)) < tolerance, `${id} is ${now(id).toFixed(3)} now and was ${before(id).toFixed(3)} before`);
  }
  const colored = COLORED_IDS.reduce((sum, id) => sum + now(id), 0);
  assert.ok(Math.abs(colored - 0.2) < tolerance, `all colored Grass together is ${colored.toFixed(3)}, should be 0.2`);
});

test("524 pool: when the colored slot comes up, each of the 17 colored Grass entries is equally likely", () => {
  const ids = draw(POOL_NOW).filter(isColored);
  assert.ok(ids.length > 1500, `${ids.length} colored draws`);
  const of = shares(ids);
  for (const id of COLORED_IDS) assert.ok(Math.abs(of(id) - 1 / 17) < 0.02, `${id} is ${of(id).toFixed(3)} of the colored draws, should be ${(1 / 17).toFixed(3)}`);
});

test("524 pool: the same dice give the same tiles as before day 14.4, except that the Red Grass slot may be any colored Grass", () => {
  const { before, now } = DRAW_PAIR();
  assert.equal(before.length, now.length);
  before.forEach((id, i) => {
    if (id === "T5") assert.ok(isColored(now[i]), `draw ${i}: was Red Grass, is ${now[i]}`);
    else assert.equal(now[i], id, `draw ${i}`);
  });
});

test("524 pool: a catalog with no colored Grass is unchanged: every tile entry has its own slot", () => {
  const of = shares(draw(baseTiles));
  for (const id of ["T1", "T2", "T3", "T4"]) assert.ok(Math.abs(of(id) - 0.25) < tolerance, `${id} is ${of(id).toFixed(3)}`);
});
