import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { dailyGremlinFeature } from "./208.ts";

const feature = { id: "F2", kind: "feature", name: "The Daily Gremlin", madeBy: "W19", attrs: {} };
const notes = { id: "F1", kind: "feature", name: "Notes and Comments", madeBy: "W12", attrs: {} };

test("208.1: with the feature in the catalog, the rule finds The Daily Gremlin (W19)", () => {
  const ctx = makeCtx({ day: 11, catalog: [notes, feature], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(dailyGremlinFeature(ctx)?.id, "F2");
});
test("208.1: without it, the rule has nothing to act on (703.4)", () => {
  const ctx = makeCtx({ day: 11, catalog: [notes], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(dailyGremlinFeature(ctx), null);
});
test("208.1: the newsletter is dormant: the module has no hooks, so it changes nothing on the board, at night or in a turn", () => {
  assert.equal(rule.rule, 208);
  assert.deepEqual(Object.keys(rule), ["rule"]);
});
