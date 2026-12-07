import { test } from "node:test";
import assert from "node:assert/strict";
import rule from "./525.ts";

test("525: the module is rule 525", () => {
  assert.equal(rule.rule, 525);
});
test("525.1 (dormant): no engine power draws a player's avatar, so the rule has no hooks: it refuses nothing and returns no effects", () => {
  for (const hook of ["actionAllowed", "afterAction", "giveCreature", "giveItem", "night", "creatureDrawing", "placement", "dayEnd"]) {
    assert.equal((rule as any)[hook], undefined, hook);
  }
});
