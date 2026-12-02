import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { hiddenTile } from "./519.ts";

const flashlight = { id: "I10", kind: "item", name: "Flashlight", madeBy: "W16", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const catalog = [flower, flashlight];

const player = (ref: string, x: number, y: number, state = "living", items: any = {}) => ({ ref, x, y, z: 0, state, hearts: 3, items });
const ctxOf = (o: any) => makeCtx({ day: 8, catalog, ...o });
const move = (to: any) => ({ kind: "move", to }) as any;
/** A tile 1 or 2 steps from the hidden one, on the island, for the mover to stand on. */
const besideOf = (t: any) => ({ x: t.x === -4 ? t.x + 1 : t.x - 1, y: t.y });

test("519.2: the hidden tile is a ground tile of the starting island, and the same every time", () => {
  const ctx = ctxOf({});
  const t = hiddenTile(ctx, flashlight);
  assert.ok(t.x >= -4 && t.x <= 3 && t.y >= -4 && t.y <= 3 && t.z === 0, JSON.stringify(t));
  assert.ok(ctx.tiles.has(t.x, t.y, t.z));
  assert.deepEqual(hiddenTile(ctxOf({ seed: "other" }), flashlight), t);
});

test("519.1, 519.2: the first living player to move onto the hidden tile receives the Flashlight, once", () => {
  const t = hiddenTile(ctxOf({}), flashlight);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y)] });
  const fx = rule.afterAction!(ctx, { ref: "a" } as any, move(t)) as any[];
  assert.deepEqual(fx, [{ type: "grant", player: "a", entry: "I10", count: 1, once: "w16-flashlight" }]);
  assert.equal(validateEffect(fx[0]), null);
});

test("519.2: nothing once a player or a creature holds the Flashlight", () => {
  const t = hiddenTile(ctxOf({}), flashlight);
  const b = besideOf(t);
  const byPlayer = ctxOf({ players: [player("a", b.x, b.y), player("b", 10, 10, "living", { I10: 1 })] });
  assert.deepEqual(rule.afterAction!(byPlayer, { ref: "a" } as any, move(t)), []);
  const byCreature = ctxOf({ players: [player("a", b.x, b.y)], creatures: [{ id: 1, entry: "C1", x: 20, y: 20, z: 0, hearts: 3, resting: false, items: { I10: 1 } }] });
  assert.deepEqual(rule.afterAction!(byCreature, { ref: "a" } as any, move(t)), []);
});

test("519.1: a move elsewhere, a Ghost's move or another action gives nothing", () => {
  const t = hiddenTile(ctxOf({}), flashlight);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y), player("g", b.x, b.y + 1, "ghost")] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move({ x: b.x, y: b.y + 1, z: 0 })), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "g" } as any, move(t)), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "propose" } as any), []);
});

test("519: while the Flashlight (W16) is not in the catalog the rule does nothing (703.4)", () => {
  const t = hiddenTile(ctxOf({}), flashlight);
  const b = besideOf(t);
  const ctx = ctxOf({ catalog: [flower], players: [player("a", b.x, b.y)] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});
