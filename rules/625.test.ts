import { test } from "node:test";
import assert from "node:assert/strict";
import rule from "./625.ts";

test("625.1 is dormant: no hook lets the Water of Rest be used, gives points or takes the jug until days can be picked and kept", () => {
  assert.equal(rule.rule, 625);
  for (const hook of ["useItem", "night", "afterAction", "dayEnd", "sitePanels", "giveItem", "actionAllowed"]) {
    assert.equal((rule as any)[hook], undefined, hook);
  }
});
