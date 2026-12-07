import { test } from "node:test";
import assert from "node:assert/strict";
import { loadGame, makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { attributes } from "./531.ts";

const game = await loadGame(import.meta.url);
const house = { id: "S1", kind: "structure", name: "House", madeBy: "W6", attrs: { size: { w: 4, h: 4 }, refuge: true } };
const hut = { id: "S7", kind: "structure", name: "Meditation Hut", madeBy: "W25", attrs: { size: { w: 2, h: 2 } } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: "1x1" } };
const chest = { id: "S2", kind: "structure", name: "Treasure Chest", madeBy: "P28", attrs: { size: "1x1" } };
const flower = { id: "S3", kind: "structure", name: "Flower", madeBy: "P33", attrs: { size: "1x1" } };
const rainbow = { id: "S4", kind: "structure", name: "Rainbow", madeBy: "P42", attrs: { size: "1x1" } };
const golden = { id: "S5", kind: "structure", name: "Golden Flower", madeBy: "P43", attrs: { size: "1x1" } };
const moleHole = { id: "S6", kind: "structure", name: "Mole Hole", madeBy: "W14", attrs: { size: { w: 1, h: 1 } } };
const dice = { id: "S8", kind: "structure", name: "Era Dice", madeBy: "W26", attrs: { size: { w: 2, h: 2 } } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const era = { era: 1, name: null, champion: "a", day: 13 };
const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, score: 0, items: {} });
const grid = (n: number, z = 0) => Array.from({ length: n * n }, (_, i) => ({ x: i % n, y: Math.floor(i / n), z }));
const ctxOf = (o: any) => makeCtx({ day: 13, catalog: [blob, shed, hut, house], tiles: grid(12), players: [player("a", 0, 0)], eraEnded: era, ...o });
const night = (o: any = {}) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
const seeds = Array.from({ length: 40 }, (_, i) => `s${i}`);
const sizeOf = (id: string, cat: any[]) => {
  const v: any = cat.find((e) => e.id === id)!.attrs.size;
  if (typeof v === "string") { const [w, h] = v.split("x").map(Number); return { w, h }; }
  return v;
};

test("531.1, 531.2: the first night of a new Era, 5 structures from the catalog are placed, each wholly on charted tiles nothing else is on", () => {
  for (const seed of seeds) {
    const ctx = ctxOf({ seed });
    const out = rule.night!(ctx, { applied: [] } as any) as any[];
    assert.equal(out.length, 5, seed);
    const taken = new Set<string>(["0,0,0"]);   // the player's tile
    for (const e of out) {
      assert.equal(validateEffect(e), null, seed);
      assert.equal(e.type, "place");
      assert.ok(["S1", "S7", "S9"].includes(e.entry), `${seed}: ${e.entry}`);
      const { w, h } = sizeOf(e.entry, ctx.catalog as any[]);
      for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < h; dy++) {
        const k = `${e.tile.x + dx},${e.tile.y + dy},${e.tile.z}`;
        assert.ok(ctx.tiles.has(e.tile.x + dx, e.tile.y + dy, e.tile.z), `charted ${k} (${seed})`);
        assert.ok(!taken.has(k), `unoccupied and not shared ${k} (${seed})`);
        taken.add(k);
      }
    }
  }
});

test("531.1: a night with no new Era, nothing is placed", () => {
  assert.deepEqual(night({ eraEnded: null }), []);
});

test("531.1: a structure that does not fit is not placed: only a 2x2 spot is left, so only picks of the Hut or the Shed land, and none of the House", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }];
  let fewer = false;
  for (const seed of seeds) {
    const out = night({ seed, tiles, players: [player("a", 9, 9)] });
    assert.ok(out.length <= 5);
    if (out.length < 5) fewer = true;
    assert.ok(out.every((e) => e.entry !== "S1"), `the House needs 4x4 (${seed})`);
    const covered = new Set<string>();
    for (const e of out) { const { w, h } = sizeOf(e.entry, [hut, shed, house]); for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < h; dy++) { const k = `${e.tile.x + dx},${e.tile.y + dy}`; assert.ok(!covered.has(k), `overlap (${seed})`); covered.add(k); } }
  }
  assert.ok(fewer, "some nights place fewer than 5");
});

test("531.3: a piece of any state, a creature or a structure on a tile blocks it; with no free tile nothing is placed", () => {
  const tiles = grid(2);
  assert.deepEqual(night({ catalog: [shed], tiles, players: [player("a", 0, 0), player("b", 1, 0), player("d", 0, 1, "dead"), player("e", 1, 1)] }), []);
  assert.deepEqual(night({ catalog: [shed], tiles, players: [player("a", 9, 9)], creatures: [{ id: 1, entry: "C1", x: 0, y: 0, z: 0, hearts: 3, resting: false, items: {} }], structures: [{ id: 4, entry: "S9", x: 1, y: 0, z: 0, w: 1, h: 1 }, { id: 5, entry: "S9", x: 0, y: 1, z: 0, w: 1, h: 1 }, { id: 6, entry: "S9", x: 1, y: 1, z: 0, w: 1, h: 1 }] }), []);
  // a 1x1 structure on 4 free tiles: at most 4 of the 5 picks can land, never on the same tile twice
  for (const seed of seeds) {
    const out = night({ seed, catalog: [shed], tiles, players: [player("a", 9, 9)] });
    assert.equal(out.length, 4, seed);
    assert.equal(new Set(out.map((e) => `${e.tile.x},${e.tile.y}`)).size, 4, seed);
  }
});

test("531.3: a footprint stays on one level", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 1 }, { x: 1, y: 1, z: 1 }];
  for (const seed of seeds) assert.deepEqual(night({ seed, catalog: [hut], tiles, players: [player("a", 9, 9)] }), []);
});

test("531.4: the structures an older rule places itself are never drawn", () => {
  const all = [shed, chest, flower, rainbow, golden, moleHole, dice];
  const got = new Set<string>();
  for (const seed of seeds) for (const e of night({ seed, catalog: all })) got.add(e.entry);
  assert.deepEqual([...got], ["S9"]);
  assert.deepEqual(night({ catalog: [chest, flower, rainbow, golden, moleHole, dice] }), []);
});

test("531.3: a structure with no size is not drawn, whatever its text", () => {
  const bad = { id: "S10", kind: "structure", name: "Blank", madeBy: null, attrs: {} };
  const odd = { id: "S11", kind: "structure", name: "Odd", madeBy: null, attrs: { size: "wide" } };
  assert.deepEqual(night({ catalog: [bad, odd] }), []);
  for (const seed of seeds.slice(0, 10)) assert.ok(night({ seed, catalog: [bad, shed] }).every((e) => e.entry === "S9"));
});

test("703.1: this rule defines size, the one attribute a structure needs (704.1)", () => {
  assert.equal(attributes.length, 1);
  assert.deepEqual([attributes[0].key, attributes[0].type, attributes[0].kinds], ["size", "size", ["structure"]]);
});

test("531: the same seed gives the same night; a catalog with no structure places nothing", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed }), night({ seed }));
  assert.deepEqual(night({ catalog: [blob] }), []);
});

test("531.4: the structures drawn from are exactly the game's structures that no rule's placement hook answers for", () => {
  const ctx = makeCtx({ catalog: game.catalog });
  const claimed = new Set<string>();
  for (const m of game.modules as any[]) {
    if (typeof m.placement !== "function") continue;
    for (const e of game.catalog as any[]) if (e.kind === "structure" && m.placement(ctx, e) !== undefined) claimed.add(e.id);
  }
  const unclaimed = (game.catalog as any[]).filter((e) => e.kind === "structure" && !claimed.has(e.id)).map((e) => e.id).sort();
  const drawn = new Set<string>();
  for (const seed of seeds) for (const e of rule.night!(makeCtx({ day: 13, seed, catalog: game.catalog, tiles: grid(30), players: [], eraEnded: era }), { applied: [] } as any) as any[]) drawn.add(e.entry);
  assert.deepEqual([...drawn].sort(), unclaimed);
  assert.ok(unclaimed.length > 0 && claimed.size > 0);
});
