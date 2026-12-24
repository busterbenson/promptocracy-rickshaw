import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./623.ts";

const fairy = { id: "C17", kind: "creature", name: "Water Fairy", madeBy: "W29", attrs: { hearts: 3, temper: "neutral" } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: { w: 1, h: 1 } } };
const catalog = [blob, shed, fairy];
const era = { era: 1, name: null, champion: "a", day: 12 };
const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, deadDay: null, items: {} });
const creature = (id: number, entry: string, x: number, y: number) => ({ id, entry, x, y, z: 0, hearts: 3, resting: false, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 13, catalog, players: [player("a", 0, 0)], eraEnded: era, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
const seeds = Array.from({ length: 30 }, (_, i) => `s${i}`);
const key = (t: any) => `${t.x},${t.y},${t.z}`;

test("623.1, 623.2: on the first night after an Era ends, the Water Fairy appears on a free charted tile", () => {
  for (const seed of seeds) {
    const ctx = ctxOf({ seed });
    const out = rule.night!(ctx, { applied: [] } as any) as any[];
    assert.equal(out.length, 1, seed);
    assert.equal(validateEffect(out[0]), null);
    assert.deepEqual(out[0], { type: "appear", entry: "C17", tile: out[0].tile });
    assert.ok(ctx.tiles.has(out[0].tile.x, out[0].tile.y, out[0].tile.z), seed);
    assert.notEqual(key(out[0].tile), "0,0,0");
  }
});

test("623.2: a tile with a piece, a creature or a structure doesn't qualify; none appears when no tile qualifies", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }];
  for (const seed of seeds.slice(0, 10)) {
    const out = night({
      seed, tiles,
      creatures: [creature(1, "C1", 1, 0)],
      structures: [{ id: 4, entry: "S9", x: 2, y: 0, z: 0, w: 1, h: 1 }],
    });
    assert.deepEqual(out, [{ type: "appear", entry: "C17", tile: { x: 3, y: 0, z: 0 } }]);
    assert.equal(validateEffect(out[0]), null);
  }
  assert.deepEqual(night({ tiles: [{ x: 0, y: 0, z: 0 }] }), []);
});

test("623.2: while she is on the board she stays, and no second Water Fairy appears", () => {
  assert.deepEqual(night({ creatures: [creature(7, "C17", 3, 3)] }), []);
});

test("623.2: on a night no Era ended she does not appear (her first appearance is her placement when built, 701.5)", () => {
  assert.deepEqual(night({ eraEnded: null }), []);
  assert.equal((rule as any).placement, undefined);
});

test("703.4: with no Water Fairy in the catalog the rule does nothing", () => {
  assert.deepEqual(night({ catalog: [blob, shed] }), []);
});

test("623: the Water Fairy is found by its commission (W29), whatever its id", () => {
  const out = night({ catalog: [blob, { ...fairy, id: "C40" }] });
  assert.equal(out.length, 1);
  assert.equal(out[0].entry, "C40");
});

test("623: the same seed gives the same tile", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed }), night({ seed }));
});
