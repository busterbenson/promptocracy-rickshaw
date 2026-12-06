import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./620.ts";

const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 1, deadDay: state === "living" ? null : 1 });
const night = (players: any[], rolls: number[]) => {
  let i = 0;
  const ctx = { ...makeCtx({ day: 12, players }), rng: () => rolls[i++ % rolls.length] };
  return rule.night!(ctx as any, { applied: [] } as any) as any[];
};

test("620.1: three living players on a diagonal, a hit (under 1 in 10): each gets 1 heart back", () => {
  const out = night([player("a", 0, 0), player("b", 1, 1), player("c", 2, 2)], [0.05]);
  assert.deepEqual(out, [effects.heal("a", 1), effects.heal("b", 1), effects.heal("c", 1)]);
  assert.deepEqual(out.map((e) => e.type), ["heal", "heal", "heal"]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("620.1: the other diagonal counts too", () => {
  assert.equal(night([player("a", 0, 2), player("b", 1, 1), player("c", 2, 0)], [0.0]).length, 3);
});

test("620.1: a miss (1 in 10 or more) mends nothing", () => {
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1), player("c", 2, 2)], [0.1]), []);
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1), player("c", 2, 2)], [0.9]), []);
});

test("620.1: rows, columns, gaps and only two do not count", () => {
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 0), player("c", 2, 0)], [0]), []);
  assert.deepEqual(night([player("a", 0, 0), player("b", 0, 1), player("c", 0, 2)], [0]), []);
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1), player("c", 3, 3)], [0]), []);
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1)], [0]), []);
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1), player("c", 2, 0)], [0]), []);
});

test("620.1: dead players and Ghosts are not in a set", () => {
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1, "dead"), player("c", 2, 2)], [0]), []);
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1), player("c", 2, 2, "ghost")], [0]), []);
});

test("620.2: the three stand on one level", () => {
  assert.deepEqual(night([player("a", 0, 0), player("b", 1, 1, "living", 1), player("c", 2, 2)], [0]), []);
});

test("620.2: four on a diagonal are two sets, each rolled once; the middle two get a heart from each hit", () => {
  const four = [player("a", 0, 0), player("b", 1, 1), player("c", 2, 2), player("d", 3, 3)];
  const both = night(four, [0, 0]);
  assert.equal(both.length, 6);
  for (const e of both) assert.equal(validateEffect(e), null);
  assert.equal(night(four, [0, 0.5]).length, 3);
  assert.equal(night(four, [0.5, 0.5]).length, 0);
});

test("620.1: one roll per set, not per player", () => {
  let calls = 0;
  const ctx = { ...makeCtx({ day: 12, players: [player("a", 0, 0), player("b", 1, 1), player("c", 2, 2)] }), rng: () => (calls++, 0.5) };
  rule.night!(ctx as any, { applied: [] } as any);
  assert.equal(calls, 1);
});
