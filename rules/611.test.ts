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

test("611.1: one neutral creature appears each night, never a hostile one (no temper is neutral, 602.1)", () => {
  const seen = new Set<string>();
  for (const seed of ["a", "b", "c", "d", "e", "f", "g", "h"]) {
    const e = night({ players: [at("a", 0, 0)], seed });
    assert.equal(e.length, 1, seed);
    assert.equal(e[0].type, "appear");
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
    assert.deepEqual(e.map((x) => x.tile), [{ x: 3, y: 0, z: 0 }], seed);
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

test("611: the same seed picks the same creature and tile", () => {
  const o = { players: [at("a", 0, 0)], seed: "same" };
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
    const e = rule.night!(makeCtx({ day: 9, catalog: cat, players: [at("a", 0, 0)], seed: `s${i}` }), { applied: [] }) as any[];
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
    const e = rule.night!(makeCtx({ day: 9, catalog: cat, players: [at("a", 0, 0)], creatures, seed: `u${i}` }), { applied: [] }) as any[];
    assert.equal(e.length, 1);
    assert.equal(e[0].entry, "C14", `seed u${i}`);
  }
  const both = [...creatures, { id: 2, entry: "C14", x: 6, y: 5, z: 0, hearts: 3, resting: false }];
  const none = rule.night!(makeCtx({ day: 9, catalog: cat, players: [at("a", 0, 0)], creatures: both, seed: "x" }), { applied: [] }) as any[];
  assert.deepEqual(none, [], "every neutral one is on the board: none appears");
});
