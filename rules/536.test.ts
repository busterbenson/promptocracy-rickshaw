import { test } from "node:test";
import assert from "node:assert/strict";
import rule, { SEASONS, seasonOf, currentSeason } from "./536.ts";

test("536.1: a season is one of spring, summer, fall or winter, and the same day number always gives the same one", () => {
  for (let d = 0; d < 200; d++) {
    assert.ok(SEASONS.includes(seasonOf(d)));
    assert.equal(seasonOf(d), seasonOf(d));
  }
});

test("536.1: the draw reaches every season", () => {
  const seen = new Set<string>();
  for (let d = 1; d <= 200; d++) seen.add(seasonOf(d));
  assert.deepEqual([...seen].sort(), ["fall", "spring", "summer", "winter"]);
});

test("536.1: every day of an Era has the season of the day it started on", () => {
  const era = { era: 3, name: null, champion: null, startedDay: 12 };
  assert.equal(currentSeason({ era, day: 12 }), seasonOf(12));
  assert.equal(currentSeason({ era, day: 19 }), seasonOf(12));
  assert.equal(currentSeason({ era: null }), null);
});

test("536.1, 536.2: the rule changes no points and takes nothing off the board (the season's look is dormant; 511 prevails)", () => {
  assert.equal(rule.rule, 536);
  for (const hook of ["night", "afterAction", "actionAllowed", "onEnacted", "dayEnd", "stepAllowed", "biteAllowed"]) {
    assert.equal((rule as any)[hook], undefined, hook);
  }
});
