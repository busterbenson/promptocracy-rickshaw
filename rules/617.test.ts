import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { FINDS_NEEDED, FIND_POINTS, isFind } from "./617.ts";
import { secretTile } from "./616.ts";

const toad = { id: "C16", kind: "creature", name: "The Ancient Toad", madeBy: "W18", attrs: { hearts: 3, temper: "neutral" }, day: 9 };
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

const pointsFor = (visits: any[], ref = "a", state = "living") => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ players: [player(ref, b.x, b.y, state)], visits });
  return rule.afterAction!(ctx, { ref } as any, move(t));
};
const visitsOn = (...days: number[]) => { const t = secretTile(ctxOf({}), toad); return days.map((day) => ({ player: "a", x: t.x, y: t.y, z: 0, day })); };

test("617.1: the third find gives 10 points, once: the first, second, fourth and later finds give nothing", () => {
  assert.equal(FINDS_NEEDED, 3);
  assert.deepEqual(pointsFor(visitsOn(10, 11)), [{ type: "points", player: "a", delta: FIND_POINTS, reason: "found the Ancient Toad 3 times (617.1)" }]);
  assert.deepEqual(pointsFor([]), []);
  assert.deepEqual(pointsFor(visitsOn(10)), []);
  assert.deepEqual(pointsFor(visitsOn(10, 11, 12)), []);
  assert.deepEqual(pointsFor(visitsOn(10, 11, 12, 13)), []);
});

test("617.1: every visit counts, twice in one day too", () => {
  assert.equal(pointsFor(visitsOn(10, 10)).length, 1);
});

test("617.1, 617.2: visits on or before the day the Toad was made do not count, and another player's visits are not yours", () => {
  assert.deepEqual(pointsFor(visitsOn(7, 8, 9)), []);
  assert.equal(pointsFor(visitsOn(9, 10)).length, 0, "the day-9 visit is before the Toad existed: this is only the second find");
  assert.equal(pointsFor(visitsOn(9, 10, 11)).length, 1, "days 10 and 11 count, so this is the third find");
  assert.deepEqual(pointsFor(visitsOn(10, 11), "b"), [], "player b has no visits of their own");
});

test("617.1: a player who is not living is given nothing", () => {
  assert.deepEqual(pointsFor(visitsOn(10, 11), "a", "ghost"), []);
});

test("617: while the Ancient Toad (W18) is not in the catalog there is nothing to find (703.4)", () => {
  const t = secretTile(ctxOf({}), toad);
  const b = besideOf(t);
  const ctx = ctxOf({ catalog: [blob], players: [player("a", b.x, b.y)] });
  assert.equal(isFind(ctx, { ref: "a" }, move(t)), false);
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, move(t)), []);
});
