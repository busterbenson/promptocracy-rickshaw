import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { notesFeature } from "./207.ts";

const feature = { id: "F1", kind: "feature", name: "Notes and Comments", madeBy: "W12", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };

test("207.1: with the feature in the catalog, the rule finds the Notes and Comments entry (W12)", () => {
  const ctx = makeCtx({ day: 6, catalog: [flower, feature], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(notesFeature(ctx)?.id, "F1");
});
test("207.1: without it, the rule has nothing to act on (703.4)", () => {
  const ctx = makeCtx({ day: 6, catalog: [flower], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(notesFeature(ctx), null);
});
test("207.1: notes are part of the site, not the board: the module has no hooks and changes nothing in play", () => {
  assert.equal(rule.rule, 207);
  assert.deepEqual(Object.keys(rule), ["rule"]);
});
