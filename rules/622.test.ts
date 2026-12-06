import { test } from "node:test";
import assert from "node:assert/strict";
import rule, { DAYS, GOLD } from "./622.ts";

const HOOKS = [
  "actionAllowed", "afterAction", "onJoin", "spawnTile", "applyOrder", "onEnacted", "dayEnd", "giveItem", "giveCreature", "strikeCreature",
  "nameItem", "writeSpell", "night", "placement", "creatureDrawing", "biteAllowed", "postNote", "ending",
];

test("622.1: the rule's numbers are the voted ones: 1 to 5 Gold Coins, from the day after it is given, gone by the 5th day", () => {
  assert.deepEqual(GOLD, { min: 1, max: 5 });
  assert.deepEqual(DAYS, { from: 1, by: 5 });
});
test("622.1 is dormant (107.10): it answers no hook, so no fur is turned into gold and none disappears", () => {
  assert.equal((rule as any).rule, 622);
  for (const h of HOOKS) assert.equal((rule as any)[h], undefined, h);
  assert.equal((rule as any).hooks?.night, undefined);
  assert.equal((rule as any).hooks?.afterAction, undefined);
});
