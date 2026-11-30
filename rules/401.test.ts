import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./401.ts";

test("401.1: the proposer of an applied proposal gets 15 points", () => {
  const out = rule.onEnacted!(makeCtx(), { number: 8, player: "p1" } as any);
  assert.deepEqual(out, [{ type: "points", player: "p1", delta: 15, reason: "P8 was applied" }]);
});

test("401.1: no longer 10 points", () => {
  const out = rule.onEnacted!(makeCtx(), { number: 35, player: "p2" } as any) as any[];
  assert.equal(out.length, 1);
  assert.notEqual(out[0].delta, 10);
  assert.equal(out[0].player, "p2");
});
