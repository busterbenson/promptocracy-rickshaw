import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { secretTile, standsOnSecretTile } from "./616.ts";

const toad = { id: "C16", kind: "creature", name: "The Ancient Toad", madeBy: "W18", attrs: { hearts: 3, temper: "neutral" } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: {} };
const catalog = [blob, toad];

const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 9, catalog, ...o });
const move = (to: any) => ({ kind: "move", to }) as any;
const besideOf = (t: any) => ({ x: t.x === -4 ? t.x + 1 : t.x - 1, y: t.y });

test("616.2: the secret tile is a ground tile of the starting island, and the same every time", () => {
  const ctx = ctxOf({});
  const t = secretTile(ctx, toad);
  assert.ok(t.x >= -4 && t.x <= 3 && t.y >= -4 && t.y <= 3 && t.z === 0, JSON.stringify(t));
  assert.ok(ctx.tiles.has(t.x, t.y, t.z));
  assert.deepEqual(secretTile(ctxOf({ seed: "other" }), toad), t);
});

test("616.1, 616.2: a living player's own move onto the secret tile is standing on it", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y), player("g", b.x, b.y + 1, "ghost")] });
  assert.equal(standsOnSecretTile(ctx, { ref: "a" }, move(t)), true);
  assert.equal(standsOnSecretTile(ctx, { ref: "g" }, move(t)), false);
  assert.equal(standsOnSecretTile(ctx, { ref: "a" }, move({ x: b.x, y: b.y + 1, z: 0 })), false);
  assert.equal(standsOnSecretTile(ctx, { ref: "a" }, { kind: "propose" }), false);
});

test("616.1: the Toad card can't be shown yet, so standing on the secret tile has no effect", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y)] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});

test("616: while the Ancient Toad (W18) is not in the catalog there is no secret tile (703.4)", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ catalog: [blob], players: [player("a", b.x, b.y)] });
  assert.equal(standsOnSecretTile(ctx, { ref: "a" }, move(t)), false);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});
