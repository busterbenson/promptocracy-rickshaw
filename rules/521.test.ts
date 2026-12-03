import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { inStorm, stormCentre } from "./521.ts";

const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const cat = { id: "C2", kind: "creature", name: "Cat", madeBy: null, attrs: { hearts: 3, temper: "neutral" } };
const catalog = [blob, cat];

// a 7 by 7 square of charted tiles, -3..3
const tiles: any[] = [];
for (let x = -3; x <= 3; x++) for (let y = -3; y <= 3; y++) tiles.push({ x, y, z: 0 });

const ctxOf = (o: any = {}) => makeCtx({ day: 9, catalog, tiles, players: [], ...o });
const creature = (entry = "C1") => ({ id: 1, entry, x: 9, y: 9, z: 0, hearts: 3, resting: false });

test("521.1: each night a storm appears over a charted tile, told in the night's log, and nothing is placed", () => {
  const ctx = ctxOf();
  const c = stormCentre(ctx)!;
  assert.ok(ctx.tiles.has(c.x, c.y, c.z));
  const e = rule.night!(ctx, { applied: [] } as any) as any[];
  assert.equal(e.length, 1);
  for (const x of e) assert.equal(validateEffect(x), null);
  assert.equal(e[0].type, "log");
  assert.match(JSON.stringify(e[0]), new RegExp(`${c.x}, ${c.y}, ${c.z}`));
});

test("521.2: the storm's tile is the same every time it is asked on one night, and is drawn again on another day", () => {
  const a = stormCentre(ctxOf());
  assert.deepEqual(stormCentre(ctxOf()), a);
  assert.deepEqual(stormCentre(ctxOf({ tiles: [...tiles].reverse() })), a, "the order the tiles are listed in does not matter");
  const seen = new Set<string>();
  for (let day = 1; day <= 30; day++) seen.add(JSON.stringify(stormCentre(ctxOf({ day }))));
  assert.ok(seen.size > 3, `storm tiles over 30 days: ${seen.size}`);
});

test("521.1: with no charted tile, no storm appears", () => {
  const ctx = ctxOf({ tiles: [] });
  assert.equal(stormCentre(ctx), null);
  assert.deepEqual(rule.night!(ctx, { applied: [] } as any), []);
});

test("521.1: the storm covers its tile and the charted tiles next to it, diagonals included, and nothing further", () => {
  for (let day = 1; day <= 10; day++) {
    const ctx = ctxOf({ day });
    const c = stormCentre(ctx)!;
    for (const t of tiles) {
      const near = Math.max(Math.abs(t.x - c.x), Math.abs(t.y - c.y)) <= 1;
      assert.equal(inStorm(ctx, t), near, `day ${day}: ${t.x},${t.y}`);
    }
    assert.equal(inStorm(ctx, { x: c.x, y: c.y, z: 1 }), false, "another level is not next to it");
  }
});

test("521.1: an uncharted tile next to the storm is not in it", () => {
  const two = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }];
  const ctx = ctxOf({ tiles: two });
  const c = stormCentre(ctx)!;
  assert.equal(inStorm(ctx, c), true);
  assert.equal(inStorm(ctx, { x: c.x, y: 1, z: 0 }), false);
});

test("521.1: a living player in the storm can't be bitten by a hostile creature; a refusal names this rule", () => {
  const c = stormCentre(ctxOf())!;
  const ctx = ctxOf({ players: [{ ref: "a", x: c.x, y: c.y, z: c.z }] });
  const r = rule.biteAllowed!(ctx, creature() as any, ctx.players[0]) as any;
  assert.match(r.error, /521\.1/);
});

test("521.1: outside the storm, for a neutral creature, or for a player who is not living, it says nothing", () => {
  const c = stormCentre(ctxOf())!;
  const far = tiles.find((t) => Math.max(Math.abs(t.x - c.x), Math.abs(t.y - c.y)) > 1)!;
  const ctx = ctxOf({
    players: [
      { ref: "out", x: far.x, y: far.y, z: 0 },
      { ref: "in", x: c.x, y: c.y, z: 0 },
      { ref: "d", x: c.x, y: c.y, z: 0, state: "dead" },
      { ref: "g", x: c.x, y: c.y, z: 0, state: "ghost" },
    ],
  });
  const p = (ref: string) => ctx.players.find((x: any) => x.ref === ref)!;
  assert.equal(rule.biteAllowed!(ctx, creature() as any, p("out")), null);
  assert.equal(rule.biteAllowed!(ctx, creature("C2") as any, p("in")), null);
  assert.equal(rule.biteAllowed!(ctx, creature() as any, p("d")), null);
  assert.equal(rule.biteAllowed!(ctx, creature() as any, p("g")), null);
});

test("521.1: ctx.mayBite runs this rule's answer", () => {
  const c = stormCentre(ctxOf())!;
  const far = tiles.find((t) => Math.max(Math.abs(t.x - c.x), Math.abs(t.y - c.y)) > 1)!;
  const ctx = ctxOf({ modules: [rule], players: [{ ref: "a", x: c.x, y: c.y, z: 0 }, { ref: "out", x: far.x, y: far.y, z: 0 }] });
  assert.equal(ctx.mayBite(creature(), "a"), false);
  assert.equal(ctx.mayBite(creature(), "out"), true);
});
