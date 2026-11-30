import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./510.ts";

const chest = { id: "S2", kind: "structure", name: "Treasure Chest", madeBy: "P28", attrs: { size: "1x1" } };
const cloak = { id: "I2", kind: "item", name: "Invisible Cloak", madeBy: "P28", attrs: { acquired: "510" } };
const coins = { id: "I3", kind: "item", name: "Gold Coins", madeBy: "P28", attrs: { acquired: "510" } };
const wish = { id: "I4", kind: "item", name: "Wish", madeBy: "P28", attrs: { acquired: "510" } };
const shed = { id: "S9", kind: "structure", name: "Shed", attrs: { size: "1x1" } };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const catalog = [blob, shed, chest, cloak, coins, wish];
const treasureIds = ["I2", "I3", "I4"];

const player = (ref: string, x: number, y: number, state = "living", z = 0, items: any = {}) => ({ ref, x, y, z, state, hearts: 3, items });
const trio = () => [player("a", 0, 0), player("b", 1, 0), player("c", 0, 1)];
const ctxOf = (o: any) => makeCtx({ day: 6, catalog, ...o });
const night = (o: any) => rule.night!(ctxOf(o), { applied: [] }) as any[];
const dist = (a: any, b: any) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const seeds = Array.from({ length: 40 }, (_, i) => `s${i}`);
// a 4x4 patch where no tile is 3 steps from any of the trio
const patch = () => {
  const out: any[] = [];
  for (let x = -1; x <= 2; x++) for (let y = -1; y <= 2; y++) out.push({ x, y, z: 0 });
  return out;
};

test("510.1, 510.2: three living players next to each other make one chest appear, exactly 3 steps from one of them, on a clear charted tile", () => {
  const players = trio();
  for (const seed of seeds) {
    const ctx = ctxOf({ seed, players });
    const e = rule.night!(ctx, { applied: [] }) as any[];
    assert.equal(e.length, 1, seed);
    assert.equal(e[0].type, "place", seed);
    assert.deepEqual(e[0], effects.place("S2", e[0].tile));
    const t = e[0].tile;
    assert.ok(ctx.tiles.has(t.x, t.y, t.z), `charted (${seed})`);
    assert.ok(players.some((p) => dist(p, t) === 3), `3 steps from one of them (${seed})`);
    assert.ok(!players.some((p) => p.x === t.x && p.y === t.y), `unoccupied (${seed})`);
  }
});

test("510.2: no chest when only two are next to each other, the three are in a line (not each next to the other two), one is dead or a Ghost, or one is on another level", () => {
  for (const seed of seeds.slice(0, 10)) {
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("b", 1, 0)] }), []);
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("b", 1, 0), player("c", 2, 0)] }), []);
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("b", 1, 0), player("c", 0, 1, "dead")] }), []);
    assert.deepEqual(night({ seed, players: [player("a", 0, 0), player("b", 1, 0), player("c", 0, 1, "ghost")] }), []);
    const tiles = [...patch(), { x: 0, y: 1, z: 1 }, { x: 3, y: 0, z: 0 }];
    assert.deepEqual(night({ seed, tiles, players: [player("a", 0, 0), player("b", 1, 0), player("c", 0, 1, "living", 1)] }), []);
  }
});

test("510.2: at most one chest a night, and none when no tile 3 steps away is charted and clear", () => {
  for (const seed of seeds.slice(0, 10)) {
    // only tiles within 2 steps of the trio are charted: nothing qualifies
    assert.deepEqual(night({ seed, tiles: patch(), players: trio() }), []);
    // two groups of three far apart: still one chest
    const two = [...trio(), player("d", -4, -4), player("e", -3, -4), player("f", -4, -3)];
    const e = night({ seed, players: two });
    assert.equal(e.filter((x) => x.type === "place").length, 1, seed);
  }
});

test("510.2: a tile with a creature or a structure on it does not qualify", () => {
  const tiles = [...patch(), { x: 3, y: 0, z: 0 }];
  for (const seed of seeds.slice(0, 10)) {
    // (3,0) is the only tile 3 steps from one of them
    assert.deepEqual(night({ seed, tiles, players: trio() }), [effects.place("S2", { x: 3, y: 0, z: 0 })]);
    assert.deepEqual(night({ seed, tiles, players: trio(), creatures: [{ id: 1, entry: "C1", x: 3, y: 0, z: 0, hearts: 3, resting: false, items: {} }] }), []);
    assert.deepEqual(night({ seed, tiles, players: trio(), structures: [{ id: 4, entry: "S9", x: 3, y: 0, z: 0, w: 1, h: 1 }] }), []);
  }
});

test("510.3: the first living player to move onto a chest gets one random treasure, and the chest leaves the board", () => {
  const structures = [{ id: 7, entry: "S2", x: 1, y: 1, z: 0, w: 1, h: 1 }];
  const got = new Set<string>();
  for (const seed of seeds) {
    const ctx = ctxOf({ seed, players: [player("a", 0, 0)], structures });
    const e = rule.afterAction!(ctx, { ref: "a" } as any, { kind: "move", to: { x: 1, y: 1, z: 0 } } as any) as any[];
    assert.equal(e.length, 2, seed);
    const id = treasureIds.find((i) => JSON.stringify(e[0]) === JSON.stringify(effects.grant("a", i)));
    assert.ok(id, `a treasure for a (${seed})`);
    got.add(id!);
    assert.deepEqual(e[1], effects.remove({ structure: 7 }));
  }
  assert.equal(got.size, 3, "each of the three treasures can come up");
});

test("510.3: a move elsewhere, a Ghost's move, or a structure that isn't a chest gives nothing", () => {
  const structures = [{ id: 7, entry: "S2", x: 1, y: 1, z: 0, w: 1, h: 1 }, { id: 8, entry: "S9", x: 2, y: 2, z: 0, w: 1, h: 1 }];
  const ctx = ctxOf({ players: [player("a", 0, 0), player("g", 0, 1, "ghost")], structures });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "move", to: { x: 1, y: 0, z: 0 } } as any), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "move", to: { x: 2, y: 2, z: 0 } } as any), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "g" } as any, { kind: "move", to: { x: 1, y: 1, z: 0 } } as any), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "give_creature", creature: 1, entry: "I1" } as any), []);
});

test("510.3: a living player standing on a chest at night (pushed there) reaches it; a dead one doesn't", () => {
  const structures = [{ id: 7, entry: "S2", x: 2, y: 2, z: 0, w: 1, h: 1 }];
  for (const seed of seeds.slice(0, 10)) {
    const e = night({ seed, players: [player("a", 2, 2)], structures });
    assert.equal(e.length, 2, seed);
    assert.ok(treasureIds.some((i) => JSON.stringify(e[0]) === JSON.stringify(effects.grant("a", i))), seed);
    assert.deepEqual(e[1], effects.remove({ structure: 7 }));
    assert.deepEqual(night({ seed, players: [player("d", 2, 2, "dead")], structures }), []);
  }
});

test("510.2: the chest is not placed at random when it is built (701.5); other entries are not this rule's", () => {
  const ctx = ctxOf({});
  assert.equal(rule.placement!(ctx, chest as any), null);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
  assert.equal(rule.placement!(ctx, blob as any), undefined);
});

test("510: while there is no chest in the catalog the rule does nothing (703.4)", () => {
  const none = { catalog: [blob, shed] };
  assert.deepEqual(night({ ...none, players: trio() }), []);
  const ctx = ctxOf({ ...none, players: [player("a", 0, 0)], structures: [{ id: 8, entry: "S9", x: 1, y: 1, z: 0, w: 1, h: 1 }] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "move", to: { x: 1, y: 1, z: 0 } } as any), []);
  assert.equal(rule.placement!(ctx, shed as any), undefined);
});

test("510.1: the Wish's power to choose where to move is dormant: holding one adds no move and no effect", () => {
  assert.equal((rule as any).actionAllowed, undefined);
  assert.equal((rule as any).applyAction, undefined);
  const players = [player("a", 0, 0, "living", 0, { I4: 1 })];
  assert.deepEqual(night({ players }), []);
  const ctx = ctxOf({ players });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "move", to: { x: 3, y: 3, z: 0 } } as any), []);
});

test("510: the same seed gives the same chest", () => {
  for (const seed of seeds.slice(0, 10)) assert.deepEqual(night({ seed, players: trio() }), night({ seed, players: trio() }));
});
