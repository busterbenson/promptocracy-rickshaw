import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./529.ts";

const dice = { id: "S8", kind: "structure", name: "Era Dice", madeBy: "W26", attrs: { size: { w: 2, h: 2 } } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: { w: 1, h: 1 } } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const catalog = [blob, shed, dice];
const era = { era: 1, name: null, champion: "a", day: 12 };
const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, score: 0, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 13, catalog, players: [player("a", 0, 0)], eraEnded: era, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
const seeds = Array.from({ length: 30 }, (_, i) => `s${i}`);
const at = (x: number, y: number) => ({ x, y, z: 0 });

test("529.1, 529.2: the night an Era ends, one Era Dice appears where all 4 of its tiles are charted and unoccupied", () => {
  for (const seed of seeds) {
    const ctx = ctxOf({ seed });
    const out = rule.night!(ctx, { applied: [] } as any) as any[];
    assert.equal(out.length, 1, seed);
    assert.equal(validateEffect(out[0]), null);
    assert.equal(out[0].type, "place");
    const t = out[0].tile;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      assert.ok(ctx.tiles.has(t.x + dx, t.y + dy, t.z), `charted (${seed})`);
      assert.ok(!(t.x + dx === 0 && t.y + dy === 0 && t.z === 0), `unoccupied (${seed})`);
    }
  }
});

test("529.2: the only spot whose 4 tiles are all charted and clear is the one picked", () => {
  const tiles = [at(0, 0), at(1, 0), at(0, 1), at(1, 1), at(2, 0), at(2, 1)];
  for (const seed of seeds.slice(0, 10)) {
    // a piece on (0,0) leaves only the corner (1,0)
    const out = night({ seed, tiles, players: [player("a", 0, 0)] });
    assert.equal(out.length, 1);
    assert.equal(validateEffect(out[0]), null);
    assert.deepEqual(out[0].tile, { x: 1, y: 0, z: 0 });
  }
});

test("529.2: a piece of any state, a creature or a structure on a tile blocks it; none appears when no spot qualifies", () => {
  const tiles = [at(0, 0), at(1, 0), at(0, 1), at(1, 1)];
  assert.deepEqual(night({ tiles, players: [player("a", 5, 5), player("d", 1, 1, "dead")] }), []);
  assert.deepEqual(night({ tiles, players: [player("a", 5, 5)], creatures: [{ id: 1, entry: "C1", x: 0, y: 1, z: 0, hearts: 3, resting: false, items: {} }] }), []);
  assert.deepEqual(night({ tiles, players: [player("a", 5, 5)], structures: [{ id: 4, entry: "S9", x: 1, y: 0, z: 0, w: 1, h: 1 }] }), []);
  assert.deepEqual(night({ tiles: [at(0, 0), at(1, 0), at(0, 1)], players: [player("a", 5, 5)] }), []);
});

test("529.1: a night no Era ended, no dice appears", () => {
  assert.deepEqual(night({ eraEnded: null }), []);
});

test("529.2: the Era Dice is not placed when it is built (701.5); other entries are not this rule's", () => {
  const ctx = ctxOf({});
  assert.equal(rule.placement!(ctx, dice as any), null);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
});

test("703.4: with no Era Dice in the catalog the rule does nothing", () => {
  assert.deepEqual(night({ catalog: [blob, shed] }), []);
  assert.equal(rule.placement!(ctxOf({ catalog: [blob, shed] }), shed as any), undefined);
});

test("529: the same seed gives the same spot", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed }), night({ seed }));
});

test("529.1: the dice is placed in one of the entry's saved drawings, picked at random (the place effect's variant)", () => {
  const seen = new Set<number>();
  for (const seed of seeds) {
    const out = night({ seed, catalog: [blob, shed, { ...dice, drawings: 4 }] });
    assert.equal(out.length, 1);
    assert.equal(validateEffect(out[0]), null);
    assert.ok(Number.isInteger(out[0].variant) && out[0].variant >= 0 && out[0].variant < 4, `${seed}: ${out[0].variant}`);
    seen.add(out[0].variant);
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3], "every drawing comes up");
});

test("529.1: an entry with one saved drawing is placed in variant 0; none, or a count the game does not give, places it as it is; at most 20 are picked from", () => {
  const one = night({ catalog: [blob, shed, { ...dice, drawings: 1 }] });
  assert.equal(one[0].variant, 0);
  assert.equal(validateEffect(one[0]), null);
  for (const drawings of [0, undefined, null, -1, 2.5]) {
    const out = night({ catalog: [blob, shed, { ...dice, drawings }] });
    assert.equal(out.length, 1);
    assert.equal(validateEffect(out[0]), null);
    assert.ok(!("variant" in out[0]), String(drawings));
  }
  for (const seed of seeds) assert.ok(night({ seed, catalog: [blob, shed, { ...dice, drawings: 99 }] })[0].variant < 20);
});

test("529.1: the variant is picked after the spot, so the spot a seed gives does not change", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed, catalog: [blob, shed, { ...dice, drawings: 3 }] })[0].tile, night({ seed })[0].tile);
});
