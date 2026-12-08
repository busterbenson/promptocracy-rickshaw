import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./520.ts";

const flashlight = { id: "I10", kind: "item", name: "Flashlight", madeBy: "W16", attrs: {} };
const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3 } };
const catalog = [blob, grass, flashlight];

const holder = (items: any = { I10: 1 }) => ({ ref: "a", x: 9, y: 10, z: 0, state: "living", hearts: 3, items });
const ctxOf = (o: any) => makeCtx({ day: 8, catalog, players: [holder()], ...o });
const move = (to: any = { x: 10, y: 10, z: 0 }) => ({ kind: "move", to }) as any;
const lit = (o: any = {}, to?: any) => rule.afterAction!(ctxOf(o), { ref: "a" } as any, move(to)) as any[];

/** The tiles of the 7x7 square without its corners that are outside the 5x5 square without its corners, around (10, 10). */
const ring = () => {
  const out: string[] = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (Math.abs(dx) === 3 && Math.abs(dy) === 3) continue;
    const inBase = Math.abs(dx) <= 2 && Math.abs(dy) <= 2 && !(Math.abs(dx) === 2 && Math.abs(dy) === 2);
    if (!inBase) out.push(`${10 + dx},${10 + dy}`);
  }
  return out.sort();
};

test("520.1: a holder's move charts the rest of the 7x7 square, without its 4 corners", () => {
  const fx = lit();
  assert.equal(fx.length, 1);
  assert.equal(validateEffect(fx[0]), null);
  assert.equal(fx[0].type, "chart");
  assert.deepEqual(fx[0].tiles.map((t: any) => `${t.x},${t.y}`).sort(), ring());
  assert.equal(fx[0].tiles.length, 24);
  for (const [x, y] of [[7, 7], [13, 7], [7, 13], [13, 13]]) assert.ok(!fx[0].tiles.some((t: any) => t.x === x && t.y === y), `corner ${x},${y}`);
});

test("520.2: each new tile is a tile entry of the catalog (504.3), and blank when there is none", () => {
  const fx = lit();
  assert.ok(fx[0].tiles.every((t: any) => t.entry === "T1" && t.z === 0));
  const blank = lit({ catalog: [blob, flashlight] });
  assert.equal(blank[0].tiles.length, 24);
  assert.ok(blank[0].tiles.every((t: any) => !("entry" in t)));
  assert.equal(validateEffect(blank[0]), null);
});

test("520.2: tiles already charted are left alone", () => {
  const tiles = [{ x: 13, y: 10, z: 0 }, { x: 10, y: 13, z: 0 }];
  const fx = lit({ tiles });
  assert.equal(fx[0].tiles.length, 22);
  assert.ok(!fx[0].tiles.some((t: any) => (t.x === 13 && t.y === 10) || (t.x === 10 && t.y === 13)));
});

test("520.2: the exact effect for a small case: one tile left to chart", () => {
  const all = ring().map((k) => k.split(",").map(Number)).filter(([x, y]) => !(x === 13 && y === 10)).map(([x, y]) => ({ x, y, z: 0 }));
  assert.deepEqual(lit({ tiles: all }), [{ type: "chart", tiles: [{ x: 13, y: 10, z: 0, entry: "T1" }] }]);
  const none = ring().map((k) => k.split(",").map(Number)).map(([x, y]) => ({ x, y, z: 0 }));
  assert.deepEqual(lit({ tiles: none }), []);
});

test("520.2: the Flashlight is found by its commission, whatever its id", () => {
  const other = { ...flashlight, id: "I99" };
  const fx = lit({ catalog: [blob, grass, other], players: [holder({ I99: 1 })] });
  assert.equal(fx[0].tiles.length, 24);
  assert.deepEqual(lit({ catalog: [blob, grass, other], players: [holder({ I10: 1 })] }), []);
});

test("520: nothing for a player who doesn't hold it, another action, or a Flashlight whose attribute is No", () => {
  assert.deepEqual(lit({ players: [holder({})] }), []);
  assert.deepEqual(rule.afterAction!(ctxOf({}), { ref: "a" } as any, { kind: "propose" } as any), []);
  assert.deepEqual(lit({ catalog: [blob, grass, { ...flashlight, attrs: { flashlight: false } }] }), []);
});

test("520: while the Flashlight (W16) is not in the catalog the rule does nothing (703.4)", () => {
  assert.deepEqual(lit({ catalog: [blob, grass] }), []);
});

/** The entry of every tile the Flashlight charts over 500 moves with different dice (24 tiles each), over the given tile entries. */
const draw = (tiles: any[]): string[] => {
  const out: string[] = [];
  for (let seed = 1; seed <= 500; seed++) {
    const ctx = { ...ctxOf({ catalog: [blob, ...tiles, flashlight] }), rng: seededRoll(seed) };
    for (const t of (rule.afterAction!(ctx as any, { ref: "a" } as any, move()) as any[])[0].tiles) out.push(t.entry);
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

test("520 pool: colored Grass counts as ONE slot: Grass, Stinky Square, Water, Grassy Hill and colored Grass are 20% each, the same as before day 14.4", () => {
  const now = shares(draw(POOL_NOW)), before = shares(draw(POOL_BEFORE));
  for (const id of ["T1", "T2", "T3", "T4"]) {
    assert.ok(Math.abs(now(id) - 0.2) < tolerance, `${id} is ${now(id).toFixed(3)}, should be 0.2`);
    assert.ok(Math.abs(now(id) - before(id)) < tolerance, `${id} is ${now(id).toFixed(3)} now and was ${before(id).toFixed(3)} before`);
  }
  const colored = COLORED_IDS.reduce((sum, id) => sum + now(id), 0);
  assert.ok(Math.abs(colored - 0.2) < tolerance, `all colored Grass together is ${colored.toFixed(3)}, should be 0.2`);
});

test("520 pool: when the colored slot comes up, each of the 17 colored Grass entries is equally likely", () => {
  const ids = draw(POOL_NOW).filter(isColored);
  assert.ok(ids.length > 1500, `${ids.length} colored draws`);
  const of = shares(ids);
  for (const id of COLORED_IDS) assert.ok(Math.abs(of(id) - 1 / 17) < 0.02, `${id} is ${of(id).toFixed(3)} of the colored draws, should be ${(1 / 17).toFixed(3)}`);
});

test("520 pool: the same dice give the same tiles as before day 14.4, except that the Red Grass slot may be any colored Grass", () => {
  const { before, now } = DRAW_PAIR();
  assert.equal(before.length, now.length);
  before.forEach((id, i) => {
    if (id === "T5") assert.ok(isColored(now[i]), `draw ${i}: was Red Grass, is ${now[i]}`);
    else assert.equal(now[i], id, `draw ${i}`);
  });
});

test("520 pool: a catalog with no colored Grass is unchanged: every tile entry has its own slot", () => {
  const of = shares(draw(baseTiles));
  for (const id of ["T1", "T2", "T3", "T4"]) assert.ok(Math.abs(of(id) - 0.25) < tolerance, `${id} is ${of(id).toFixed(3)}`);
});
