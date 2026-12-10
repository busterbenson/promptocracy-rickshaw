import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./511.ts";

const lying = { id: "S3", kind: "structure", name: "Flower", madeBy: "P33", attrs: { size: "1x1" } };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: { acquired: "706" } };
const shed = { id: "S9", kind: "structure", name: "Shed", attrs: { size: "1x1" } };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const catalog = [blob, shed, lying, flower];

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 6, catalog, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] }) as any[];
const seeds = Array.from({ length: 40 }, (_, i) => `s${i}`);
const move = (to: any) => ({ kind: "move", to }) as any;

test("511.1, 511.2: each night one Flower appears on a charted tile no piece is on", () => {
  const players = [player("a", 0, 0), player("b", 1, 1)];
  for (const seed of seeds) {
    const ctx = ctxOf({ seed, players });
    const e = rule.night!(ctx, { applied: [] }) as any[];
    assert.equal(e.length, 1, seed);
    assert.deepEqual(e[0], effects.place("S3", e[0].tile));
    const t = e[0].tile;
    assert.ok(ctx.tiles.has(t.x, t.y, t.z), `charted (${seed})`);
    assert.ok(!players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z), `unoccupied (${seed})`);
  }
});

test("511.2: a tile with a piece, a creature or a structure on it does not qualify; none appears when no tile qualifies", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];
  for (const seed of seeds.slice(0, 10)) {
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)] }), [effects.place("S3", { x: 1, y: 0, z: 0 })]);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)], creatures: [{ id: 1, entry: "C1", x: 1, y: 0, z: 0, hearts: 3, resting: false, items: {} }] }), []);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0)], structures: [{ id: 4, entry: "S9", x: 1, y: 0, z: 0, w: 1, h: 1 }] }), []);
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0), player("b", 1, 0)] }), []);
  }
});

test("511.1, 511.3: the first living player to move onto the Flower gets one Flower (W4), and it leaves the board", () => {
  const structures = [{ id: 7, entry: "S3", x: 1, y: 1, z: 0, w: 1, h: 1 }];
  const ctx = ctxOf({ players: [player("a", 0, 0)], structures });
  const out = rule.afterAction!(ctx, { ref: "a" } as any, move({ x: 1, y: 1, z: 0 })) as any[];
  assert.deepEqual(out.slice(0, 2), [effects.grant("a", "I1"), effects.remove({ structure: 7 })]);
});

test("511.4: a living player who picks up a Flower from a tile also gets 1 point", () => {
  const structures = [{ id: 7, entry: "S3", x: 1, y: 1, z: 0, w: 1, h: 1 }];
  const ctx = ctxOf({ players: [player("a", 0, 0)], structures });
  const out = rule.afterAction!(ctx, { ref: "a" } as any, move({ x: 1, y: 1, z: 0 })) as any[];
  assert.equal(out.length, 3);
  assert.deepEqual(out[2], { type: "points", player: "a", delta: 1, reason: "picking up a Flower" });
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("511.4: no point without a pickup (a move elsewhere, a Ghost on the Flower)", () => {
  const structures = [{ id: 7, entry: "S3", x: 1, y: 1, z: 0, w: 1, h: 1 }];
  const ctx = ctxOf({ players: [player("a", 0, 0), player("g", 0, 1, "ghost")], structures });
  for (const [ref, to] of [["a", { x: 1, y: 0, z: 0 }], ["g", { x: 1, y: 1, z: 0 }]] as const) {
    const out = rule.afterAction!(ctx, { ref } as any, move(to)) as any[];
    assert.ok(!out.some((e) => e.type === "points"));
  }
});

test("511.3: a move elsewhere, a Ghost's move, another structure, or another action gives nothing", () => {
  const structures = [{ id: 7, entry: "S3", x: 1, y: 1, z: 0, w: 1, h: 1 }, { id: 8, entry: "S9", x: 2, y: 2, z: 0, w: 1, h: 1 }];
  const ctx = ctxOf({ players: [player("a", 0, 0), player("g", 0, 1, "ghost")], structures });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move({ x: 1, y: 0, z: 0 })), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move({ x: 2, y: 2, z: 0 })), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "g" } as any, move({ x: 1, y: 1, z: 0 })), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "give_creature", creature: 1, entry: "I1" } as any), []);
});

test("511.2: the Flower on the board is not placed at random when it is built (701.5); other entries are not this rule's", () => {
  const ctx = ctxOf({});
  assert.equal(rule.placement!(ctx, lying as any), null);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
  assert.equal(rule.placement!(ctx, flower as any), undefined);
});

test("511: while the Flower (W4) or the Flower on the board is not in the catalog the rule does nothing (703.4)", () => {
  for (const cat of [[blob, shed, lying], [blob, shed, flower], [blob, shed]]) {
    assert.deepEqual(night({ catalog: cat, players: [player("a", 0, 0)] }), []);
    const ctx = ctxOf({ catalog: cat, players: [player("a", 0, 0)], structures: [{ id: 7, entry: "S3", x: 1, y: 1, z: 0, w: 1, h: 1 }] });
    assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move({ x: 1, y: 1, z: 0 })), []);
  }
});

test("511: the same seed gives the same tile", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed, players: [player("a", 0, 0)] }), night({ seed, players: [player("a", 0, 0)] }));
});
