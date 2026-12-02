import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./612.ts";

const mole = { id: "C15", kind: "creature", name: "Mole", madeBy: "W14", attrs: { hearts: 3, temper: "neutral" } };
const hole = { id: "S6", kind: "structure", name: "Mole Hole", madeBy: "W14", attrs: { size: { w: 1, h: 1 } } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: "1x1" } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const catalog = [blob, shed, mole, hole];

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, deadDay: null, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 8, catalog, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
const seeds = Array.from({ length: 40 }, (_, i) => `s${i}`);
const key = (t: any) => `${t.x},${t.y},${t.z}`;
/** A place effect for the Mole Hole (S6), checked field by field against literals. */
const isHole = (e: any) => e.type === "place" && e.entry === "S6" && !e.under && e.tile && typeof e.tile.x === "number";

test("612.1, 612.2: with no Mole Hole on the board, the Mole appears and digs two Mole Holes, on three different free charted tiles", () => {
  const players = [player("a", 0, 0), player("b", 1, 1)];
  for (const seed of seeds) {
    const ctx = ctxOf({ seed, players });
    const e = rule.night!(ctx, { applied: [] } as any) as any[];
    for (const x of e) assert.equal(validateEffect(x), null, seed);
    assert.equal(e.length, 3, seed);
    assert.deepEqual(e[0], { type: "appear", entry: "C15", tile: e[0].tile });
    assert.ok(isHole(e[1]) && isHole(e[2]), JSON.stringify(e));
    const tiles = [e[0].tile, e[1].tile, e[2].tile];
    assert.equal(new Set(tiles.map(key)).size, 3, `three different tiles (${seed})`);
    for (const t of tiles) {
      assert.ok(ctx.tiles.has(t.x, t.y, t.z), `charted (${seed})`);
      assert.ok(!players.some((p) => key(p) === key(t)), `no piece there (${seed})`);
    }
  }
});

test("612.2: tiles with a piece, a creature or a structure don't qualify; with fewer than three free tiles nothing comes", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }];
  for (const seed of seeds.slice(0, 10)) {
    const e = night({ seed, tiles, players: [player("a", 0, 0)] });
    assert.equal(e.length, 3, seed);
    assert.deepEqual(new Set(e.map((x) => key(x.tile))), new Set(["1,0,0", "2,0,0", "3,0,0"]));
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)], creatures: [{ id: 1, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false, items: {} }] }), []);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)], structures: [{ id: 4, entry: "S9", x: 2, y: 0, z: 0, w: 1, h: 1 }] }), []);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0), player("b", 3, 0)] }), []);
  }
});

test("612.2: while a Mole Hole is on the board the Mole doesn't come again (once in each Era)", () => {
  for (const seed of seeds.slice(0, 10)) {
    assert.deepEqual(night({ seed, players: [player("a", 0, 0)], structures: [{ id: 5, entry: "S6", x: 2, y: 2, z: 0, w: 1, h: 1 }] }), []);
  }
});

test("612.2: the Mole and the Mole Hole are not placed at random when built (701.5); other entries are not this rule's", () => {
  const ctx = ctxOf({});
  assert.equal(rule.placement!(ctx, mole as any), null);
  assert.equal(rule.placement!(ctx, hole as any), null);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
  assert.equal(rule.placement!(ctx, blob as any), undefined);
});

test("612: while the Mole or the Mole Hole is not in the catalog the rule does nothing (703.4)", () => {
  for (const cat of [[blob, shed, mole], [blob, shed, hole], [blob, shed]]) {
    assert.deepEqual(night({ catalog: cat, players: [player("a", 0, 0)] }), []);
    const ctx = ctxOf({ catalog: cat });
    assert.equal(rule.placement!(ctx, shed as any), undefined);
  }
  assert.equal(rule.placement!(ctxOf({ catalog: [blob, shed] }), mole as any), undefined);
});

test("612: the same seed gives the same tiles", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed, players: [player("a", 0, 0)] }), night({ seed, players: [player("a", 0, 0)] }));
});
