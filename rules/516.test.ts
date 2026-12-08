import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./516.ts";

const golden = { id: "S5", kind: "structure", name: "Golden Flower", madeBy: "P43", attrs: { size: "1x1" } };
const umbrella = { id: "I8", kind: "item", name: "Umbrella", madeBy: "P43", attrs: { acquired: "516" } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: "1x1" } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3 } };
const catalog = [blob, shed, golden, umbrella];

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 7, catalog, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
const seeds = Array.from({ length: 140 }, (_, i) => `s${i}`);
const one = [{ x: 1, y: 0, z: 0 }];
/** A place effect for the Golden Flower (S5) on the tile, checked field by field against literals. */
const isPlaceAt = (e: any, x: number, y: number, z = 0) =>
  e.type === "place" && e.entry === "S5" && e.under === true && JSON.stringify(e.tile) === JSON.stringify({ x, y, z });
const isGrant = (e: any, ref: string) => e.type === "grant" && e.player === ref && e.entry === "I8" && (e.count ?? 1) === 1 && e.once === undefined;

test("516.1, 516.2: about 1 night in 7 a raincloud appears (logged) and a Golden Flower grows on a charted tile; otherwise nothing", () => {
  let days = 0;
  for (const seed of seeds) {
    const ctx = ctxOf({ seed, players: [player("a", 0, 0)] });
    const e = rule.night!(ctx, { applied: [] } as any) as any[];
    for (const x of e) assert.equal(validateEffect(x), null, seed);
    if (!e.length) continue;
    days++;
    assert.equal(e[0].type, "log");
    const placed = e.find((x) => x.type === "place");
    assert.ok(placed, seed);   // the flower always grows, even on the tile "a" stands on
    const t = placed.tile;
    assert.ok(isPlaceAt(placed, t.x, t.y, t.z), JSON.stringify(placed));
    assert.ok(ctx.tiles.has(t.x, t.y, t.z), seed);
  }
  // 1 in 7 of 140 nights is 20; the seeded rolls land near it, never every night or none
  assert.ok(days >= 6 && days <= 40, `raincloud days: ${days}`);
});

test("516.1: with nobody on the tile, the flower grows there (placed with under, which costs nothing when the tile is clear) and nobody gets an umbrella", () => {
  let seen = 0;
  for (const seed of seeds) {
    const e = night({ seed, tiles: one, players: [player("a", 5, 5)] });
    if (!e.length) continue;
    seen++;
    assert.equal(e.length, 2);
    assert.equal(e[0].type, "log");
    assert.ok(isPlaceAt(e[1], 1, 0), JSON.stringify(e[1]));
    assert.equal(validateEffect(e[1]), null);
  }
  assert.ok(seen > 0);
});

test("516.1: a living player standing on the tile gets an Umbrella, and the flower grows at once under their piece", () => {
  let seen = 0;
  for (const seed of seeds) {
    const e = night({ seed, tiles: one, players: [player("a", 1, 0), player("b", 5, 5)] });
    if (!e.length) continue;
    seen++;
    assert.equal(e.length, 3, seed);
    assert.equal(e[0].type, "log");
    assert.ok(isPlaceAt(e[1], 1, 0), JSON.stringify(e[1]));
    assert.ok(isGrant(e[2], "a"), JSON.stringify(e[2]));
    for (const x of e) assert.equal(validateEffect(x), null);
  }
  assert.ok(seen > 0);
});

test("516.1: a dead player or Ghost on the tile gets no umbrella", () => {
  for (const seed of seeds) {
    for (const state of ["dead", "ghost"]) {
      const e = night({ seed, tiles: one, players: [player("d", 1, 0, state)] });
      assert.ok(!e.some((x) => x.type === "grant"), seed);
      if (e.length) assert.ok(e.some((x) => isPlaceAt(x, 1, 0)), seed);   // the flower still grows under a body that is not living
    }
  }
});

test("516.2: a tile with a creature or a structure on it does not qualify; none appears when no tile qualifies", () => {
  for (const seed of seeds) {
    assert.deepEqual(night({ seed, tiles: one, creatures: [{ id: 1, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false, items: {} }] }), []);
    assert.deepEqual(night({ seed, tiles: one, structures: [{ id: 4, entry: "S9", x: 1, y: 0, z: 0, w: 1, h: 1 }] }), []);
  }
});

test("516.3: the Golden Flower is not placed at random when it is built (701.5); other entries are not this rule's", () => {
  const ctx = ctxOf({});
  assert.equal(rule.placement!(ctx, golden as any), null);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
});

test("516: while the Golden Flower or the Umbrella (P43) is not in the catalog the rule does nothing (703.4)", () => {
  for (const seed of seeds) {
    assert.deepEqual(night({ seed, catalog: [blob, shed], players: [player("a", 1, 0)], tiles: one }), []);
    assert.deepEqual(night({ seed, catalog: [blob, shed, golden], players: [player("a", 1, 0)], tiles: one }), []);
    assert.deepEqual(night({ seed, catalog: [blob, shed, umbrella], players: [player("a", 1, 0)], tiles: one }), []);
  }
  assert.equal(rule.placement!(ctxOf({ catalog: [blob, shed] }), golden as any), undefined);
});

test("516: the same seed gives the same night", () => {
  for (const seed of seeds.slice(0, 20)) assert.deepEqual(night({ seed, players: [player("a", 0, 0)] }), night({ seed, players: [player("a", 0, 0)] }));
});

const flowerItem = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const pick = (o: any = {}) => rule.afterAction!(
  ctxOf({ catalog: o.catalog ?? [...catalog, flowerItem], players: [player("a", 1, 0, o.state ?? "living")], structures: o.structures ?? [{ id: 3, entry: "S5", x: 1, y: 0, z: 0, w: 1, h: 1 }], today: { gives: [], pickups: o.pickups ?? [], moves: [] } }),
  { ref: "a" } as any, { kind: "move", to: o.to ?? { x: 1, y: 0, z: 0 } } as any) as any[];

test("516.4: a living player who moves onto the Golden Flower's tile picks a Flower (W4); the flower stays (no remove)", () => {
  const e = pick();
  assert.equal(e.length, 1);
  assert.equal(e[0].type, "grant");
  assert.equal(e[0].player, "a");
  assert.equal(e[0].entry, "I1");
  assert.equal(validateEffect(e[0]), null);
});
test("516.4: at most once a day: not when they were already handed a Flower today", () => {
  assert.deepEqual(pick({ pickups: [{ player: "a", entry: "I1" }] }), []);
  assert.equal(pick({ pickups: [{ player: "b", entry: "I1" }] }).length, 1);   // someone else's pick-up does not count
});
test("516.4: nothing on another tile, another structure, for a dead player or Ghost, another action, or before the Flower item exists (703.4)", () => {
  assert.deepEqual(pick({ to: { x: 2, y: 0, z: 0 } }), []);
  assert.deepEqual(pick({ structures: [{ id: 3, entry: "S9", x: 1, y: 0, z: 0, w: 1, h: 1 }] }), []);
  assert.deepEqual(pick({ state: "dead" }), []);
  assert.deepEqual(pick({ state: "ghost" }), []);
  assert.deepEqual(pick({ catalog }), []);
  assert.deepEqual(rule.afterAction!(ctxOf({ catalog: [...catalog, flowerItem], players: [player("a", 1, 0)] }), { ref: "a" } as any, { kind: "give_item" } as any), []);
});

const hostile = { id: "C2", kind: "creature", name: "Grump", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const neutral = { id: "C3", kind: "creature", name: "Cat", madeBy: null, attrs: { hearts: 3, temper: "neutral" } };
const biter = (entry: string) => ({ id: 1, entry, x: 2, y: 0, z: 0, hearts: 3, resting: false, items: {} });
const goldenOn = [{ id: 3, entry: "S5", x: 1, y: 0, z: 0, w: 1, h: 1 }];
const askBite = (o: any, entry: string, ref: string) => {
  const ctx = ctxOf({ catalog: o.catalog ?? [...catalog, hostile, neutral], players: o.players ?? [player("a", 1, 0), player("out", 3, 0), player("d", 1, 0, "dead"), player("g", 1, 0, "ghost")], structures: o.structures ?? goldenOn, modules: o.modules });
  return { ctx, r: rule.biteAllowed!(ctx, biter(entry) as any, ctx.players.find((p: any) => p.ref === ref)!) as any };
};

test("516.5: a living player on the Golden Flower's tile can't be bitten by a hostile creature; the refusal names this rule", () => {
  assert.match(askBite({}, "C2", "a").r.error, /516\.5/);
});
test("516.5: off the tile, on another structure, for a neutral creature, or for a dead player or Ghost, it says nothing", () => {
  assert.equal(askBite({}, "C2", "out").r, null);
  assert.equal(askBite({}, "C3", "a").r, null);
  assert.equal(askBite({}, "C2", "d").r, null);
  assert.equal(askBite({}, "C2", "g").r, null);
  assert.equal(askBite({ structures: [{ id: 4, entry: "S9", x: 1, y: 0, z: 0, w: 1, h: 1 }] }, "C2", "a").r, null);
});
test("516.5: while the Golden Flower (P43) is not in the catalog it says nothing (703.4)", () => {
  assert.equal(askBite({ catalog: [blob, shed, umbrella, hostile] }, "C2", "a").r, null);
});
test("516.5: ctx.mayBite runs this rule's answer", () => {
  const { ctx } = askBite({ modules: [rule] }, "C2", "a");
  assert.equal(ctx.mayBite(biter("C2"), "a"), false);
  assert.equal(ctx.mayBite(biter("C2"), "out"), true);
});
