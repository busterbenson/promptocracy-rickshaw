import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./611.ts";

const catalog = [
  { id: "C1", kind: "creature", attrs: { temper: "hostile", hearts: 3 } },
  { id: "C2", kind: "creature", attrs: { temper: "neutral", hearts: 3 } },
  { id: "C3", kind: "creature", attrs: { hearts: 2 } },
  { id: "S1", kind: "structure", name: "House", attrs: { size: { w: 1, h: 1 } } },
];
const at = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state });
const night = (o: any) => rule.night!(makeCtx({ day: 8, catalog, ...o }), { applied: [] }) as any[];
const appears = (e: any[]) => e.filter((x) => x.type === "appear");
const steps = (e: any[]) => e.filter((x) => x.type === "step");
const dist = (a: any, b: any) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const grid = (n: number) => {
  const out: any[] = [];
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) out.push({ x, y, z: 0 });
  return out;
};

test("611.1: one neutral creature appears each night, never a hostile one (no temper is neutral, 602.1)", () => {
  const seen = new Set<string>();
  for (const seed of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
    const e = appears(night({ players: [at("a", 0, 0)], seed }));
    assert.equal(e.length, 1, seed);
    assert.equal(validateEffect(e[0]), null);
    assert.ok(["C2", "C3"].includes(e[0].entry), seed);
    seen.add(e[0].entry);
  }
  assert.ok(!seen.has("C1"));
});

test("611.1, 611.2: it appears only on a charted tile no piece, creature or structure is on", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }, { x: 3, y: 0, z: 0 }];
  const o = {
    tiles,
    players: [at("a", 0, 0), at("d", 1, 0, "dead")],
    creatures: [{ id: 1, entry: "C1", x: 2, y: 0, z: 0, hearts: 3, resting: false }],
  };
  for (const seed of ["a", "b", "c", "d"]) {
    const e = night({ ...o, seed });
    assert.deepEqual(appears(e).map((x) => x.tile), [{ x: 3, y: 0, z: 0 }], seed);
    assert.equal(validateEffect(e[0]), null);
  }
  const blocked = night({ ...o, structures: [{ id: 1, entry: "S1", x: 3, y: 0, z: 0, w: 1, h: 1 }] });
  assert.deepEqual(blocked, []);
});

test("611.1: the effect is a plain appear of a neutral entry", () => {
  const e = night({ tiles: [{ x: 0, y: 0, z: 0 }], catalog: [catalog[1]], players: [] });
  assert.deepEqual(e, [{ type: "appear", entry: "C2", tile: { x: 0, y: 0, z: 0 } }]);
  assert.equal(validateEffect(e[0]), null);
});

test("611.1: nothing appears when no tile qualifies or the catalog has no neutral creature", () => {
  assert.deepEqual(night({ tiles: [{ x: 0, y: 0, z: 0 }], players: [at("a", 0, 0)] }), []);
  assert.deepEqual(night({ catalog: [catalog[0]], players: [at("a", 0, 0)] }), []);
});

test("611: the same seed picks the same creature, tile and steps", () => {
  const o = { players: [at("a", 0, 0)], seed: "same", creatures: [{ id: 4, entry: "C2", x: 2, y: 2, z: 0, hearts: 3, resting: false }] };
  assert.deepEqual(night(o), night(o));
});

test("611.3: Pancake asleep (only a drawing, 607.1) and the Mole (it comes only as 612 says) are never picked", () => {
  const cat = [
    { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { temper: "neutral", hearts: 3 } },
    { id: "C13", kind: "creature", name: "Pancake asleep", madeBy: "W2", attrs: { temper: "neutral", hearts: 3 } },
    { id: "C14", kind: "creature", name: "Charlie", madeBy: "W3", attrs: { temper: "neutral", hearts: 3 } },
    { id: "C15", kind: "creature", name: "Mole", madeBy: "W14", attrs: { temper: "neutral", hearts: 3 } },
  ];
  const picked = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const e = appears(rule.night!(makeCtx({ day: 9, catalog: cat, players: [at("a", 0, 0)], seed: `s${i}` }), { applied: [] }) as any[]);
    assert.equal(e.length, 1);
    picked.add(e[0].entry);
  }
  assert.ok(!picked.has("C13"), "Pancake asleep picked");
  assert.ok(!picked.has("C15"), "the Mole picked");
  assert.deepEqual([...picked].sort(), ["C12", "C14"]);
});

test("611.4: a neutral creature already on the board isn't picked again while it's there (P47, Buster 2026-12-02)", () => {
  const cat = [
    { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { temper: "neutral", hearts: 3 } },
    { id: "C14", kind: "creature", name: "Charlie", madeBy: "W3", attrs: { temper: "neutral", hearts: 3 } },
  ];
  const creatures = [{ id: 1, entry: "C12", x: 5, y: 5, z: 0, hearts: 3, resting: false }];
  for (let i = 0; i < 40; i++) {
    const e = appears(rule.night!(makeCtx({ day: 9, catalog: cat, players: [at("a", 0, 0)], creatures, seed: `u${i}` }), { applied: [] }) as any[]);
    assert.equal(e.length, 1);
    assert.equal(e[0].entry, "C14", `seed u${i}`);
  }
  const both = [...creatures, { id: 2, entry: "C14", x: 6, y: 5, z: 0, hearts: 3, resting: false }];
  const none = rule.night!(makeCtx({ day: 9, catalog: cat, players: [at("a", 0, 0)], creatures: both, seed: "x" }), { applied: [] }) as any[];
  assert.deepEqual(appears(none), [], "every neutral one is on the board: none appears");
});

// 611.5 (P63): neutral creatures wander

const wanderCat = [
  { id: "C1", kind: "creature", attrs: { temper: "hostile", hearts: 3 } },
  { id: "C2", kind: "creature", attrs: { temper: "neutral", hearts: 3 } },
  { id: "C3", kind: "creature", attrs: { hearts: 2 } },
  { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { temper: "neutral", hearts: 3 } },
  { id: "C13", kind: "creature", name: "Pancake asleep", madeBy: "W2", attrs: { temper: "neutral", hearts: 3 } },
  { id: "S1", kind: "structure", name: "House", attrs: { size: { w: 1, h: 1 } } },
];
const cr = (id: number, entry: string, x: number, y: number) => ({ id, entry, x, y, z: 0, hearts: 3, resting: false });
const wander = (o: any) => rule.night!(makeCtx({ day: 12, catalog: wanderCat, ...o }), { applied: [] }) as any[];
/** Without Pancake in the catalog, so with C2 and C3 on the board nothing appears. */
const noPancake = wanderCat.filter((e) => e.madeBy !== "W2");
const wander2 = (o: any) => wander({ catalog: noPancake, ...o });

test("611.5: each neutral creature on the board takes 1 step, diagonals included, onto a charted tile; hostile ones and Pancake don't", () => {
  const dirs = new Set<string>();
  for (let i = 0; i < 60; i++) {
    const creatures = [cr(1, "C1", 0, 0), cr(2, "C2", 4, 4), cr(3, "C3", 8, 8), cr(4, "C12", 0, 8)];
    const e = wander({ tiles: grid(9), players: [at("a", 8, 0)], creatures, seed: `w${i}` });
    assert.deepEqual(appears(e), [], "every neutral one is on the board: none appears");
    const s = steps(e);
    assert.deepEqual(s.map((x) => x.creature), [2, 3], "only the neutral ones, not the hostile one or Pancake, in the order they appeared");
    for (const x of s) assert.equal(validateEffect(x), null);
    assert.equal(dist(s[0].to, { x: 4, y: 4 }), 1);
    assert.equal(dist(s[1].to, { x: 8, y: 8 }), 1);
    dirs.add(`${s[0].to.x - 4},${s[0].to.y - 4}`);
  }
  assert.ok(dirs.size >= 6, "random direction, diagonals included");
  assert.ok([...dirs].some((d) => d.split(",").every((n) => n !== "0")), "a diagonal step happens");
});

test("611.5: the step is a plain step effect onto the only free charted tile", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }, { x: 5, y: 5, z: 0 }];
  const e = wander2({ tiles, players: [at("a", 1, 0)], creatures: [cr(7, "C2", 0, 0), cr(8, "C3", 5, 5)], seed: "p" });
  assert.deepEqual(e, [{ type: "step", creature: 7, to: { x: 1, y: 1, z: 0 } }]);
  assert.equal(validateEffect(e[0]), null);
});

test("611.5: a creature with no unoccupied charted tile next to it stays where it is (pieces of any state, creatures, structures, uncharted)", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }];
  const e = wander2({
    tiles,
    players: [at("a", 1, 0), at("d", 0, 1, "dead")],
    creatures: [cr(1, "C2", 0, 0), cr(2, "C1", 9, 9)],
    structures: [{ id: 1, entry: "S1", x: 1, y: 1, z: 0, w: 1, h: 1 }],
  });
  assert.deepEqual(e, []);
});

test("611.5: creatures move one at a time, so a later one can't take the tile an earlier one just took", () => {
  // a 3-tile row: C2 at 0, free tile at 1, C3 at 2. Whichever moves first takes tile 1; the second has nowhere to go.
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }];
  for (const seed of ["a", "b", "c"]) {
    const e = wander2({ tiles, players: [], creatures: [cr(1, "C2", 0, 0), cr(2, "C3", 2, 0)], seed });
    assert.deepEqual(e, [{ type: "step", creature: 1, to: { x: 1, y: 0, z: 0 } }], seed);
  }
});

test("611.5: the creature that appeared tonight also takes its step, after it appears", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];
  const ctx = makeCtx({ day: 12, catalog: [wanderCat[1]], tiles, players: [], creatures: [], nextCreatureId: 41 } as any);
  const e = rule.night!(ctx, { applied: [] }) as any[];
  assert.equal(e.length, 2);
  assert.equal(e[0].type, "appear");
  const from = e[0].tile;
  const to = from.x === 0 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 0, z: 0 };
  assert.deepEqual(e[1], { type: "step", creature: 41, to });
  for (const x of e) assert.equal(validateEffect(x), null);
});
