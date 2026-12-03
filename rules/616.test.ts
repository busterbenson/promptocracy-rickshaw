import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { LIMERICKS, findsSoFar, limerickFor, secretTile, standsOnSecretTile } from "./616.ts";

const toad = { id: "C16", kind: "creature", name: "The Ancient Toad", madeBy: "W18", attrs: { hearts: 3, temper: "neutral" }, day: 9 };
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

test("616.1: a living player's own move onto the secret tile shows that player, and only that player, a Toad card with a limerick", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y), player("b", b.x, b.y + 2)] });
  const out = rule.afterAction!(ctx, { ref: "a" } as any, move(t));
  assert.deepEqual(out, [{ type: "showCard", player: "a", entry: "C16", text: LIMERICKS[0] }]);
  assert.ok(out.every((e: any) => e.player === "a"), "no one else is shown it");
});

test("616.1: nothing is shown for a move elsewhere, another action, a Ghost or a dead player", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player("a", b.x, b.y), player("g", b.x, b.y + 1, "ghost"), player("d", b.x, b.y + 2, "dead")] });
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move({ x: b.x, y: b.y - 1, z: 0 })), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "propose" } as any), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "g" } as any, move(t)), []);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "d" } as any, move(t)), []);
});

test("616.1: each find shows the next limerick, and they begin again after the last; visits before the Toad was made do not count", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const visit = (day: number) => ({ player: "a", x: t.x, y: t.y, z: 0, day });
  const at = (visits: any[]) => ctxOf({ players: [player("a", b.x, b.y)], visits });
  assert.equal(findsSoFar(at([]), { ref: "a" }, toad), 1);
  assert.equal(findsSoFar(at([visit(10), visit(11), visit(11)]), { ref: "a" }, toad), 4);
  assert.equal(findsSoFar(at([visit(8), visit(9)]), { ref: "a" }, toad), 1, "days up to the one the Toad was made on are not finds");
  assert.deepEqual(rule.afterAction!(at([visit(10)]), { ref: "a" } as any, move(t)), [{ type: "showCard", player: "a", entry: "C16", text: LIMERICKS[1] }]);
  assert.equal(limerickFor(LIMERICKS.length + 1), LIMERICKS[0]);
});

test("616: while the Ancient Toad (W18) is not in the catalog there is no secret tile (703.4)", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ catalog: [blob], players: [player("a", b.x, b.y)] });
  assert.equal(standsOnSecretTile(ctx, { ref: "a" }, move(t)), false);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});
