import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./402.ts";

// The game's setting, eras.points_to_win, is 500 (402.2, P70).
const WIN = { "eras.points_to_win": 500 };
const end = (before: any, given: any[], settings: any = WIN) => rule.dayEnd!(makeCtx({ settings }), { before, given } as any);

test("402.2: reaching 500 points wins the Era", () => {
  assert.deepEqual(end({ a: 490 }, [{ player: "a", delta: 10 }]), [{ type: "champion", player: "a", reason: "reached 500 points" }]);
});
test("402.2: 499 points does not win it", () => {
  assert.deepEqual(end({ a: 489 }, [{ player: "a", delta: 10 }]), []);
});
test("402.2: 50 points no longer wins the Era (P70)", () => {
  assert.deepEqual(end({ a: 40 }, [{ player: "a", delta: 10 }]), []);
  assert.deepEqual(end({ a: 90 }, [{ player: "a", delta: 10 }]), []);
});
test("402.2: points from earlier nights count toward the 500", () => {
  assert.equal(end({ a: 495 }, [{ player: "a", delta: 10 }])[0].player, "a");
});
test("402.2: two players pass 500 the same night: the first one given points wins", () => {
  const out = end({ a: 495, b: 495 }, [{ player: "b", delta: 10 }, { player: "a", delta: 10 }]);
  assert.equal(out.length, 1);
  assert.equal(out[0].player, "b");
});
test("402.2: the first to cross 500 wins, even when another player ends the night with more points", () => {
  const out = end({ a: 499, b: 200 }, [{ player: "a", delta: 2 }, { player: "b", delta: 600 }]);
  assert.deepEqual(out.map((e: any) => e.player), ["a"]);
});
test("402.2: the points a player is given after someone has crossed 500 do not change who won", () => {
  const out = end({ a: 499, b: 499 }, [{ player: "a", delta: 1 }, { player: "b", delta: 10 }, { player: "a", delta: 10 }]);
  assert.deepEqual(out.map((e: any) => e.player), ["a"]);
});
test("402.2: points are counted in the order they are given: crossing 500 first wins even if a payment follows", () => {
  assert.deepEqual(end({ a: 495 }, [{ player: "a", delta: 10 }, { player: "a", delta: -20 }]).map((e: any) => e.player), ["a"]);
});
test("402.2: a payment given before the points keeps a player under 500", () => {
  assert.deepEqual(end({ a: 495 }, [{ player: "a", delta: -20 }, { player: "a", delta: 10 }]), []);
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
