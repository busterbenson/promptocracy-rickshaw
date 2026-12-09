import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./515.ts";

const rainbow = { id: "S4", kind: "structure", name: "Rainbow", madeBy: "P42", attrs: { size: "1x1" } };
const shed = { id: "S9", kind: "structure", name: "Shed", madeBy: null, attrs: { size: "1x1" } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3 } };
const catalog = [blob, shed, rainbow];

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 7, catalog, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];
const seeds = Array.from({ length: 140 }, (_, i) => `s${i}`);
const onBoard = (id: number, x: number, y: number, entry = "S4", z = 0) => ({ id, entry, x, y, z, w: 1, h: 1 });

test("515.1, 515.2: about 1 night in 4 a Rainbow appears, on a charted tile no piece is on; otherwise none", () => {
  const players = [player("a", 0, 0), player("b", 1, 1)];
  let rainbows = 0;
  for (const seed of seeds) {
    const ctx = ctxOf({ seed, players });
    const e = rule.night!(ctx, { applied: [] } as any) as any[];
    assert.ok(e.length <= 1, seed);
    if (!e.length) continue;
    rainbows++;
    const t = e[0].tile;
    assert.deepEqual(e[0], effects.place("S4", t));
    assert.equal(validateEffect(e[0]), null);
    assert.ok(ctx.tiles.has(t.x, t.y, t.z), `charted (${seed})`);
    assert.ok(!players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z), `unoccupied (${seed})`);
  }
  // 1 in 4 of 140 nights is 35; the seeded rolls land near it, never every night or none
  assert.ok(rainbows >= 18 && rainbows <= 55, `rainbows: ${rainbows}`);
});

test("515.2: a tile with a piece, a creature or a structure on it does not qualify; none appears when no tile qualifies", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];
  for (const seed of seeds) {
    const free = night({ seed, tiles, players: [player("a", 0, 0)] });
    if (free.length) assert.deepEqual(free, [effects.place("S4", { x: 1, y: 0, z: 0 })]);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)], creatures: [{ id: 1, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false, items: {} }] }), []);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)], structures: [onBoard(4, 1, 0, "S9")] }), []);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0), player("b", 1, 0)] }), []);
  }
});

test("515.1, 515.3: at the end of a rainbow day each living player on the rainbow gets 5 points, and the rainbow leaves the board", () => {
  for (const seed of seeds.slice(0, 20)) {
    const e = night({ seed, players: [player("a", 2, 2), player("b", 0, 0)], structures: [onBoard(7, 2, 2)] });
    assert.deepEqual(e[0], { type: "points", player: "a", delta: 5, reason: "standing on the rainbow" });
    assert.deepEqual(e[1], effects.remove({ structure: 7 }));
    for (const x of e) assert.equal(validateEffect(x), null);
    assert.equal(e.filter((x) => x.type === "points").length, 1, seed);
  }
});

test("515.3: dead players, Ghosts and players off the rainbow get nothing; the rainbow still leaves", () => {
  const e = night({ seed: "s1", players: [player("d", 2, 2, "dead"), player("g", 2, 2, "ghost"), player("u", 2, 2, "living", 1), player("n", 3, 2)], structures: [onBoard(7, 2, 2)] });
  assert.equal(e.filter((x) => x.type === "points").length, 0);
  assert.deepEqual(e[0], effects.remove({ structure: 7 }));
});

test("515: another structure gives no points and stays", () => {
  for (const seed of seeds.slice(0, 20)) {
    const e = night({ seed, players: [player("a", 2, 2)], structures: [onBoard(7, 2, 2, "S9")] });
    assert.equal(e.filter((x) => x.type === "points").length, 0);
    assert.ok(!e.some((x) => JSON.stringify(x) === JSON.stringify(effects.remove({ structure: 7 }))));
  }
});

test("515.2: the Rainbow is not placed at random when it is built (701.5); other entries are not this rule's", () => {
  const ctx = ctxOf({});
  assert.equal(rule.placement!(ctx, rainbow as any), null);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
});

test("515: while the Rainbow (P42) is not in the catalog the rule does nothing (703.4)", () => {
  for (const seed of seeds) {
    assert.deepEqual(night({ seed, catalog: [blob, shed], players: [player("a", 2, 2)], structures: [onBoard(7, 2, 2)] }), []);
  }
  assert.equal(rule.placement!(ctxOf({ catalog: [blob, shed] }), rainbow as any), undefined);
});

test("515: the same seed gives the same night", () => {
  for (const seed of seeds.slice(0, 20)) assert.deepEqual(night({ seed, players: [player("a", 0, 0)] }), night({ seed, players: [player("a", 0, 0)] }));
});
