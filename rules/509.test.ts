import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./509.ts";

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3 });
const night = (o: any) => rule.night!(makeCtx({ day: 6, ...o }), { applied: [] }) as any[];
const around = (p: any) => {
  const out: any[] = [];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if (dx || dy) out.push({ x: p.x + dx, y: p.y + dy, z: p.z ?? 0 });
  return out;
};
const seeds = Array.from({ length: 300 }, (_, i) => `s${i}`);

test("509.1: two living players next to each other are sometimes pushed 1 step, onto an unoccupied charted tile next to where they stood", () => {
  const players = [player("a", 0, 0), player("b", 1, 0)];
  let nights = 0;
  for (const seed of seeds) {
    const e = night({ seed, players });
    assert.ok(e.length <= 2, seed);
    if (e.length) nights++;
    for (const m of e) {
      const who = [...players].find((p) => around(p).some((t) => JSON.stringify(m) === JSON.stringify(effects.move(p.ref, t))));
      assert.ok(who, `a move of a or b to a tile next to them (${seed})`);
    }
    // nobody lands on the other piece's tile
    for (const m of e) for (const p of players) assert.notDeepEqual(m, effects.move(p.ref === "a" ? "b" : "a", { x: p.x, y: p.y, z: 0 }));
  }
  // two rolls of 15% a night: about 28% of nights see a push
  assert.ok(nights > 300 * 0.1 && nights < 300 * 0.5, `pushed on ${nights} of 300 nights`);
});
test("509.1: nothing when nobody is next to a living player, or the neighbour is dead or a Ghost, or on another level", () => {
  for (const seed of seeds.slice(0, 50)) {
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("b", 3, 0)] }), []);
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("d", 1, 0, "dead")] }), []);
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("g", 1, 0, "ghost")] }), []);
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("u", 1, 0, "living", 1)], tiles: [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 }, { x: -1, y: 0, z: 0 }] }), []);
  }
});
test("509.2: a player with no unoccupied charted tile next to them stays where they are; creatures and pieces block", () => {
  const tiles = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];
  for (const seed of seeds.slice(0, 100)) assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0), player("b", 1, 0)] }), []);
  const three = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 }];
  for (const seed of seeds.slice(0, 100)) {
    assert.deepEqual(night({ seed, tiles: three, players: [player("a", 0, 0), player("b", 1, 0)], creatures: [{ id: 1, entry: "C1", x: 2, y: 0, z: 0, hearts: 3, resting: false, items: {} }] }), []);
    // b can only go to 2E-ish (2,0); once b has gone, a may take the tile b left (602.6: each move sees the one before)
    const e = night({ seed, tiles: three, players: [player("a", 0, 0), player("b", 1, 0)] });
    if (e.length) assert.deepEqual(e[0], effects.move("b", { x: 2, y: 0, z: 0 }));
    if (e.length > 1) assert.deepEqual(e[1], effects.move("a", { x: 1, y: 0, z: 0 }));
  }
});
test("509: the same seed gives the same pushes", () => {
  const o = { players: [player("a", 0, 0), player("b", 1, 0), player("c", 1, 1)] };
  for (const seed of seeds.slice(0, 20)) assert.deepEqual(night({ ...o, seed }), night({ ...o, seed }));
});
