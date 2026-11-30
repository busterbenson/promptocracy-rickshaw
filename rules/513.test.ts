import { test } from "node:test";
import assert from "node:assert/strict";
import rule from "./513.ts";

test("513.1: placing a Douglas Fir Tree waits for a power the game doesn't have, so the rule refuses nothing and does nothing", () => {
  const r = rule as any;
  for (const hook of ["actionAllowed", "afterAction", "night", "placement", "giveItem", "giveCreature", "onJoin"]) assert.equal(r[hook], undefined, hook);
});
