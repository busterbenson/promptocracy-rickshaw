import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { FINDS_NEEDED, isFind } from "./617.ts";
import { secretTile } from "./616.ts";

const toad = { id: "C16", kind: "creature", name: "The Ancient Toad", madeBy: "W18", attrs: { hearts: 3, temper: "neutral" } };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: {} };
const catalog = [blob, toad];

const player = (ref: string, x: number, y: number, state = "living") => ({ ref, x, y, z: 0, state, hearts: 3, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 9, catalog, ...o });
const move = (to: any) => ({ kind: "move", to }) as any;
const besideOf = (t: any) => ({ x: t.x === -4 ? t.x + 1 : t.x - 1, y: t.y });

test("617.2: a find is a living player's own move onto the Toad's secret tile (616)", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y), player("g", b.x, b.y + 1, "ghost")] });
  assert.equal(isFind(ctx, { ref: "a" }, move(t)), true);
  assert.equal(isFind(ctx, { ref: "g" }, move(t)), false);
  assert.equal(isFind(ctx, { ref: "a" }, move({ x: b.x, y: b.y + 1, z: 0 })), false);
});

test("617.1: the game keeps no count of finds, so no points are given yet, even on a find", () => {
  assert.equal(FINDS_NEEDED, 3);
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y)] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});

test("617: while the Ancient Toad (W18) is not in the catalog there is nothing to find (703.4)", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ catalog: [blob], players: [player("a", b.x, b.y)] });
  assert.equal(isFind(ctx, { ref: "a" }, move(t)), false);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});
