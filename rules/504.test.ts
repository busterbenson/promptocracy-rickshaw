import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import { DIAGONAL_MOVES, SHARED_TILES } from "promptocracy/engine";
import rule from "./504.ts";

const players = [{ ref: "a", x: 0, y: 0 }, { ref: "b", x: 1, y: 0 }];
const ask = (to: any, o: any = {}) => rule.actionAllowed!(makeCtx({ players, ...o }), { ref: "a" }, { kind: "move", to });

test("504: one step, diagonals included, onto a free charted tile", () => {
  assert.equal(ask({ x: 0, y: 1, z: 0 }), null);
  assert.equal(ask({ x: 1, y: 1, z: 0 }), null);
  assert.equal(ask({ x: -1, y: -1, z: 0 }), null);
});
test("504: not the same tile, not two steps away (the default distance is 1)", () => {
  assert.match(ask({ x: 0, y: 0, z: 0 })!.error, /not within 1 step of you/);
  assert.equal(ask({ x: 2, y: 2, z: 0 })!.status, 400);
  assert.equal(ask({ x: 2, y: 2, z: 0 }, { settings: { "turn.move_distance": 2 } }), null);
});
test("504: another level is refused", () => {
  assert.equal(ask({ x: 0, y: 1, z: 1 })!.error, "You can only move on the level you are standing on.");
});
test("504: an uncharted tile is refused; the island's own edge tile is fine (columns run 4W..4E, x -4..3)", () => {
  const edge = { players: [{ ref: "a", x: 3, y: 0 }] };
  assert.equal(ask({ x: 3, y: 1, z: 0 }, edge), null);
  assert.deepEqual(ask({ x: 4, y: 0, z: 0 }, edge), { error: "That tile is not charted yet, so you cannot move there.", status: 400 });
});
test("504: a tile another piece stands on is refused with a 409", () => {
  assert.deepEqual(ask({ x: 1, y: 0, z: 0 }), { error: "Another piece is standing there.", status: 409 });
});
test("504: a question (no destination) and other actions pass", () => {
  assert.equal(rule.actionAllowed!(makeCtx({ players }), { ref: "a" }, { kind: "move" }), null);
  assert.equal(rule.actionAllowed!(makeCtx({ players }), { ref: "a" }, { kind: "propose" }), null);
});
test("504: moving charts the 21-tile shape around where you land, and only that", () => {
  const [e] = rule.afterAction!(makeCtx({ players }), { ref: "a" }, { kind: "move", to: { x: 10, y: 10, z: 0 } });
  assert.equal(e.type, "chart");
  assert.equal((e as any).tiles.length, 21);
  assert.ok((e as any).tiles.some((t: any) => t.x === 10 && t.y === 10 && t.z === 0));
  assert.ok(!(e as any).tiles.some((t: any) => t.x === 12 && t.y === 12), "corners stay uncharted");
});
test("504: a bigger chart radius charts more", () => {
  const [e] = rule.afterAction!(makeCtx({ players, settings: { "board.chart_radius": 3 } }), { ref: "a" }, { kind: "move", to: { x: 0, y: 0, z: 0 } });
  assert.equal((e as any).tiles.length, 37);
});
test("504: nothing is charted for other actions", () => {
  assert.deepEqual(rule.afterAction!(makeCtx({ players }), { ref: "a" }, { kind: "propose" }), []);
});
test("504: a diagonal two tiles away is refused at distance 1 and allowed at distance 2", () => {
  assert.equal(ask({ x: 2, y: 2, z: 0 })!.status, 400);
  assert.equal(ask({ x: 2, y: 2, z: 0 }, { settings: { "turn.move_distance": 2 } }), null);
});
test("504: a mover the board does not know is a 500, not a pass", () => {
  assert.deepEqual(rule.actionAllowed!(makeCtx({ players }), { ref: "ghost" }, { kind: "move", to: { x: 0, y: 1, z: 0 } }), { error: "Could not find your piece.", status: 500 });
});
test("504: a move on another level than the mover's is refused, whatever level the mover stands on", () => {
  const up = [{ ref: "a", x: 0, y: 0, z: 1 }];
  assert.equal(rule.actionAllowed!(makeCtx({ players: up, tiles: [{ x: 0, y: 1, z: 0 }, { x: 0, y: 1, z: 1 }] }), { ref: "a" }, { kind: "move", to: { x: 0, y: 1, z: 0 } })!.error, "You can only move on the level you are standing on.");
  assert.equal(rule.actionAllowed!(makeCtx({ players: up, tiles: [{ x: 0, y: 1, z: 0 }, { x: 0, y: 1, z: 1 }] }), { ref: "a" }, { kind: "move", to: { x: 0, y: 1, z: 1 } }), null);
});
test("504: a piece on another level does not block the tile", () => {
  const two = [{ ref: "a", x: 0, y: 0 }, { ref: "b", x: 1, y: 0, z: 1 }];
  assert.equal(rule.actionAllowed!(makeCtx({ players: two }), { ref: "a" }, { kind: "move", to: { x: 1, y: 0, z: 0 } }), null);
});
test("504: the chart shape is the 5x5 square without its corners, tile by tile", () => {
  const [e] = rule.afterAction!(makeCtx({ players }), { ref: "a" }, { kind: "move", to: { x: 0, y: 0, z: 0 } }) as any[];
  const have = new Set(e.tiles.map((t: any) => `${t.x},${t.y}`));
  for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
    const corner = Math.abs(dx) === 2 && Math.abs(dy) === 2;
    assert.equal(have.has(`${dx},${dy}`), !corner, `${dx},${dy}`);
  }
});
test("504: the platform constants the text relies on: diagonals count as a step, pieces cannot share a tile", () => {
  assert.equal(DIAGONAL_MOVES, true);
  assert.equal(SHARED_TILES, false);
});

test("504: nobody moves onto a creature, a dead piece or a Ghost", () => {
  const me = { ref: "a", x: 0, y: 0 };
  const players = [me, { ref: "d", x: 1, y: 0, state: "dead", deadDay: 1 }, { ref: "g", x: 0, y: 1, state: "ghost", deadDay: 1 }];
  const ctx = makeCtx({ players, creatures: [{ id: 1, entry: "C1", x: 1, y: 1, z: 0, hearts: 3, resting: false }] });
  for (const [x, y] of [[1, 0], [0, 1], [1, 1]]) assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "move", to: { x, y, z: 0 } })?.status, 409, `${x},${y}`);
  assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "move", to: { x: -1, y: 0, z: 0 } }), null);
});
test("504: a Ghost's move charts tiles like anyone's (504.1)", () => {
  const ctx = makeCtx({ players: [{ ref: "g", x: 0, y: 0, state: "ghost", deadDay: 1 }] });
  const fx = rule.afterAction!(ctx, { ref: "g" }, { kind: "move", to: { x: 1, y: 0, z: 0 } });
  assert.equal(fx[0].type, "chart");
});

const tileCatalog = (...ids: string[]) => [{ id: "C1", kind: "creature" }, ...ids.map((id) => ({ id, kind: "tile" }))] as any[];
const charted = (o: any = {}) => (rule.afterAction!(makeCtx({ players, ...o }), { ref: "a" }, { kind: "move", to: { x: 10, y: 10, z: 0 } }) as any[])[0].tiles as any[];
test("504.3: no tile entries -> every charted tile is blank", () => {
  const tiles = charted({ catalog: tileCatalog() });
  assert.equal(tiles.length, 21);
  assert.ok(tiles.every((t) => !("entry" in t)));
});
test("504.3: one tile entry -> every newly charted tile is it", () => {
  const tiles = charted({ catalog: tileCatalog("T1") });
  assert.equal(tiles.length, 21);
  assert.ok(tiles.every((t) => t.entry === "T1"));
});
test("504.3: two tile entries -> each new tile is one of them, the same under the same seed", () => {
  const a = charted({ catalog: tileCatalog("T1", "T2"), seed: "test" }), b = charted({ catalog: tileCatalog("T1", "T2"), seed: "test" });
  assert.deepEqual(a, b);
  assert.ok(a.every((t) => t.entry === "T1" || t.entry === "T2"));
  assert.ok(new Set(a.map((t) => t.entry)).size === 2, "21 draws from a fixed seed use both");
});
test("504.3: an already charted tile gets no entry", () => {
  const tiles = (rule.afterAction!(makeCtx({ players, catalog: tileCatalog("T1") }), { ref: "a" }, { kind: "move", to: { x: 3, y: 3, z: 0 } }) as any[])[0].tiles as any[];
  const island = tiles.filter((t) => t.x <= 3 && t.y <= 3);
  assert.ok(island.length > 0 && island.every((t) => !("entry" in t)));
  assert.ok(tiles.filter((t) => t.x > 3 || t.y > 3).every((t) => t.entry === "T1"));
});
test("504.3: a creature entry is never picked", () => {
  assert.ok(charted({ catalog: tileCatalog("T1") }).every((t) => t.entry !== "C1"));
});

const spell = (effect: string, target = "a", castNight = 4) => ({ id: 1, entry: "I9", caster: "z", effect, target, castNight });
test("518.2 in 504: a spell cast last night gives the player one extra step, or one fewer (never fewer than 1), for the day only", () => {
  const two = { x: 2, y: 0, z: 0 };
  assert.match(ask(two, { day: 5 })!.error, /not within 1 step/);
  assert.equal(ask(two, { day: 5, spells: [spell("extra_step")] }), null, "an extra step: 1 + 1");
  assert.equal(ask(two, { day: 6, spells: [spell("extra_step")] })!.status, 400, "the day after, it is over");
  assert.equal(ask({ x: 2, y: 0, z: 0 }, { day: 5, settings: { "turn.move_distance": 2 }, spells: [spell("fewer_step")] })!.status, 400, "2 - 1 = 1: two steps away is out");
  assert.equal(ask({ x: 0, y: 1, z: 0 }, { day: 5, settings: { "turn.move_distance": 2 }, spells: [spell("fewer_step")] }), null, "one step is still fine");
  assert.equal(ask({ x: 0, y: 1, z: 0 }, { day: 5, spells: [spell("fewer_step")] }), null, "never fewer than 1: at distance 1 a fewer-step spell still allows one step");
  assert.equal(ask(two, { day: 5, spells: [spell("extra_step", "b")] })!.status, 400, "a spell on someone else changes nothing");
  assert.equal(ask(two, { day: 5, spells: [spell("heal")] })!.status, 400, "another effect changes nothing");
});

/** The entry of every tile the moves of 600 different dice chart (a move to (10, 10) charts 21 new tiles), over the given tile entries. */
const draw = (tiles: any[]): string[] => {
  const out: string[] = [];
  for (let seed = 1; seed <= 600; seed++) {
    const ctx = makeCtx({ players, catalog: [{ id: "C1", kind: "creature" }, ...tiles], rng: seededRoll(seed) });
    for (const t of (rule.afterAction!(ctx, { ref: "a" }, { kind: "move", to: { x: 10, y: 10, z: 0 } }) as any[])[0].tiles) out.push(t.entry);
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

test("504.3 pool: colored Grass counts as ONE slot: Grass, Stinky Square, Water, Grassy Hill and colored Grass are 20% each, the same as before day 14.4", () => {
  const now = shares(draw(POOL_NOW)), before = shares(draw(POOL_BEFORE));
  for (const id of ["T1", "T2", "T3", "T4"]) {
    assert.ok(Math.abs(now(id) - 0.2) < tolerance, `${id} is ${now(id).toFixed(3)}, should be 0.2`);
    assert.ok(Math.abs(now(id) - before(id)) < tolerance, `${id} is ${now(id).toFixed(3)} now and was ${before(id).toFixed(3)} before`);
  }
  const colored = COLORED_IDS.reduce((sum, id) => sum + now(id), 0);
  assert.ok(Math.abs(colored - 0.2) < tolerance, `all colored Grass together is ${colored.toFixed(3)}, should be 0.2`);
});

test("504.3 pool: when the colored slot comes up, each of the 17 colored Grass entries is equally likely", () => {
  const ids = draw(POOL_NOW).filter(isColored);
  assert.ok(ids.length > 1500, `${ids.length} colored draws`);
  const of = shares(ids);
  for (const id of COLORED_IDS) assert.ok(Math.abs(of(id) - 1 / 17) < 0.02, `${id} is ${of(id).toFixed(3)} of the colored draws, should be ${(1 / 17).toFixed(3)}`);
});

test("504.3 pool: the same dice give the same tiles as before day 14.4, except that the Red Grass slot may be any colored Grass", () => {
  const { before, now } = DRAW_PAIR();
  assert.equal(before.length, now.length);
  before.forEach((id, i) => {
    if (id === "T5") assert.ok(isColored(now[i]), `draw ${i}: was Red Grass, is ${now[i]}`);
    else assert.equal(now[i], id, `draw ${i}`);
  });
});

test("504.3 pool: a catalog with no colored Grass is unchanged: every tile entry has its own slot", () => {
  const of = shares(draw(baseTiles));
  for (const id of ["T1", "T2", "T3", "T4"]) assert.ok(Math.abs(of(id) - 0.25) < tolerance, `${id} is ${of(id).toFixed(3)}`);
});
