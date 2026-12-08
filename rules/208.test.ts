import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { dailyGremlinFeature } from "./208.ts";

const feature = { id: "F2", kind: "feature", name: "The Daily Gremlin", madeBy: "W19", attrs: {} };
const notes = { id: "F1", kind: "feature", name: "Notes and Comments", madeBy: "W12", attrs: {} };

test("208.1: with the feature in the catalog, the rule finds The Daily Gremlin (W19)", () => {
  const ctx = makeCtx({ day: 11, catalog: [notes, feature], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(dailyGremlinFeature(ctx)?.id, "F2");
});

test("208.1: each night with the feature in the catalog, the hook asks for exactly one newsletter, under the feature", () => {
  const ctx = makeCtx({ day: 11, catalog: [notes, feature], players: [{ ref: "a", x: 0, y: 0 }] });
  const out = rule.night!(ctx) as any[];
  assert.equal(out.length, 1);
  assert.equal(out[0].type, "newsletter");
  assert.equal(out[0].entry, "F2");
});

test("208.1: without the feature, the night asks for nothing (703.4)", () => {
  const ctx = makeCtx({ day: 11, catalog: [notes], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(dailyGremlinFeature(ctx), null);
  assert.deepEqual(rule.night!(ctx), []);
});

test("208.5 is dormant: the night still asks for one plain newsletter under the feature, with nothing added", () => {
  const ctx = makeCtx({ day: 14, catalog: [notes, feature], players: [{ ref: "a", x: 0, y: 0 }] });
  const out = rule.night!(ctx) as any[];
  assert.equal(out.length, 1);
  assert.equal(validateEffect(out[0]), null);
  assert.equal(out[0].type, "newsletter");
  assert.equal(out[0].entry, "F2");
});

test("208.1: the newsletter is site text, not the board (702.1): the rule only has a night hook", () => {
  assert.equal(rule.rule, 208);
  assert.deepEqual(Object.keys(rule).sort(), ["night", "rule"]);
});
