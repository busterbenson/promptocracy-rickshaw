import { test } from "node:test";
import assert from "node:assert/strict";
import { loadGame, makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./402.ts";

// The game's setting, eras.points_to_win, is 300 (402.2, P90).
const WIN = { "eras.points_to_win": 300 };
const end = (before: any, given: any[], settings: any = WIN) => rule.dayEnd!(makeCtx({ settings }), { before, given } as any);

test("402.2: reaching 300 points wins the Era", () => {
  assert.deepEqual(end({ a: 290 }, [{ player: "a", delta: 10 }]), [{ type: "champion", player: "a", reason: "reached 300 points" }]);
});
test("402.2: 299 points does not win it", () => {
  assert.deepEqual(end({ a: 289 }, [{ player: "a", delta: 10 }]), []);
});
test("402.2: 300 points now wins where 500 was needed before (P90)", () => {
  assert.equal(end({ a: 295 }, [{ player: "a", delta: 10 }])[0].player, "a");
  assert.deepEqual(end({ a: 280 }, [{ player: "a", delta: 10 }]), []);
});
test("402.2: points from earlier nights count toward the 300", () => {
  assert.equal(end({ a: 295 }, [{ player: "a", delta: 10 }])[0].player, "a");
});
test("402.2: two players pass 300 the same night: the first one given points wins", () => {
  const out = end({ a: 295, b: 295 }, [{ player: "b", delta: 10 }, { player: "a", delta: 10 }]);
  assert.equal(out.length, 1);
  assert.equal(out[0].player, "b");
});
test("402.2: the first to cross 300 wins, even when another player ends the night with more points", () => {
  const out = end({ a: 299, b: 100 }, [{ player: "a", delta: 2 }, { player: "b", delta: 600 }]);
  assert.deepEqual(out.map((e: any) => e.player), ["a"]);
});
test("402.2: the points a player is given after someone has crossed 300 do not change who won", () => {
  const out = end({ a: 299, b: 299 }, [{ player: "a", delta: 1 }, { player: "b", delta: 10 }, { player: "a", delta: 10 }]);
  assert.deepEqual(out.map((e: any) => e.player), ["a"]);
});
test("402.2: points are counted in the order they are given: crossing 300 first wins even if a payment follows", () => {
  assert.deepEqual(end({ a: 295 }, [{ player: "a", delta: 10 }, { player: "a", delta: -20 }]).map((e: any) => e.player), ["a"]);
});
test("402.2: a payment given before the points keeps a player under 300", () => {
  assert.deepEqual(end({ a: 295 }, [{ player: "a", delta: -20 }, { player: "a", delta: 10 }]), []);
});
test("402.3, 402.4: the Champion may name the Era and make their one change (the site counts and limits them)", () => {
  assert.equal(rule.championChange!(makeCtx(), { ref: "a" } as any, "name"), null);
  assert.equal(rule.championChange!(makeCtx(), { ref: "a" } as any, "change"), null);
});
test("402.3: no points given tonight, no Era ends tonight", () => {
  assert.deepEqual(end({ a: 1500 }, []), []);
});
test("402.2: the points that win are the setting eras.points_to_win", () => {
  const set = { "eras.points_to_win": 100 };
  assert.deepEqual(end({ a: 90 }, [{ player: "a", delta: 10 }], set), [{ type: "champion", player: "a", reason: "reached 100 points" }]);
  assert.deepEqual(end({ a: 45 }, [{ player: "a", delta: 10 }], set), []);
});

// 402.5 (P102, P112, P119, P131, P142): each night, the Champion, if living, gets 80 points.
const pl = (ref: string, state = "living") => ({ ref, x: 0, y: ref.length, z: 0, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const era = (champion: string | null) => ({ era: 2, name: null, champion, startedDay: 10 });
const night = (o: any) => rule.night!(makeCtx({ day: 20, ...o }), { applied: [] } as any) as any[];

test("402.5: a living Champion gets 80 points each night (P142)", () => {
  const out = night({ players: [pl("a"), pl("bb")], era: era("a") });
  assert.deepEqual(out, [{ type: "points", player: "a", delta: 80, reason: "the Champion" }]);
  for (const e of out) assert.equal(validateEffect(e), null);
});
test("402.5: the text says 80 points (P142)", async () => {
  const { rulesMd } = await loadGame(import.meta.url);
  const flat = rulesMd.replace(/\s+/g, " ");
  assert.ok(flat.includes("**402.5** Each night, the Champion, if living, gets 80 points."));
  assert.ok(!flat.includes("**402.5** Each night, the Champion, if living, gets 50 points."));
});
test("402.5: a Champion who is dead or a Ghost gets nothing", () => {
  assert.deepEqual(night({ players: [pl("a", "dead"), pl("bb")], era: era("a") }), []);
  assert.deepEqual(night({ players: [pl("a", "ghost"), pl("bb")], era: era("a") }), []);
});
test("402.5: with no Champion yet, nobody gets the points", () => {
  assert.deepEqual(night({ players: [pl("a"), pl("bb")], era: era(null) }), []);
  assert.deepEqual(night({ players: [pl("a")], era: null }), []);
});
