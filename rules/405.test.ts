import { test } from "node:test";
import assert from "node:assert/strict";
import { assembleRules, loadGame, parseRulesMd } from "promptocracy/engine/testing";
import rule, { dayInfoCard, dayInfoCardFeature, moonEmoji, moonOf } from "./405.ts";

const { rulesMd, modules } = await loadGame(import.meta.url);
const flat = rulesMd.replace(/\s+/g, " ");

const LA = "America/Los_Angeles";
const feature = { id: "F4", kind: "feature", name: "Day Info Card", madeBy: "W22", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };

test("405.1: the voted words are in the rulebook unchanged, under a majority heading", () => {
  assert.match(rulesMd, /^### 405 The Day Info Card \[m\]$/m);
  assert.ok(flat.includes("**405.1** A logged-in player sees the Day Info Card floating at the top left of the board, showing an emoji for the day's moon phase (205.1), the Era number (402.1), the day number (203.1), and which rules are active because of the moon phase."));
  const r = parseRulesMd(rulesMd).rules.find((x: any) => x.number === 405)!;
  assert.equal(r.mark, "majority");
});
test("405.2: with the feature in the catalog, the rule finds the Day Info Card (W22)", () => {
  assert.equal(dayInfoCardFeature({ catalog: [flower, feature] })?.id, "F4");
});
test("405.2: without it, the rule has nothing to act on (703.4)", () => {
  assert.equal(dayInfoCardFeature({ catalog: [flower] }), null);
  assert.equal(dayInfoCard({ catalog: [flower], day: 13, now: "2024-04-23T19:00:00Z", settings: { "game.timezone": LA } }), null);
});
test("405.2: the moon emoji is 🌕 full, 🌑 new, 🌓 neither", () => {
  assert.equal(moonEmoji("full"), "🌕");
  assert.equal(moonEmoji("new"), "🌑");
  assert.equal(moonEmoji("neither"), "🌓");
});
test("405.1: the day's moon is worked out as 205.1 says, in the game's time zone", () => {
  assert.equal(moonOf("2024-04-08T19:00:00Z", LA), "new");
  assert.equal(moonOf("2024-04-23T19:00:00Z", LA), "full");
  assert.equal(moonOf("2024-04-15T19:00:00Z", LA), "neither");
});
test("405.1: with the feature, the card shows the moon's emoji and the day number", () => {
  assert.deepEqual(dayInfoCard({ catalog: [flower, feature], day: 13, now: "2024-04-23T19:00:00Z", settings: { "game.timezone": LA } }),
    { moon: "full", emoji: "🌕", day: 13 });
  assert.deepEqual(dayInfoCard({ catalog: [feature], day: 4, now: "2024-04-15T19:00:00Z", settings: { "game.timezone": LA } }),
    { moon: "neither", emoji: "🌓", day: 4 });
});
test("405: the card is part of the site, not the board: the module has no hook and changes nothing in play (dormant until the site can show it)", () => {
  assert.equal(rule.rule, 405);
  assert.deepEqual(Object.keys(rule).filter((k) => k !== "rule"), []);
  assert.ok(modules.some((m: any) => m.rule === 405));
  assert.doesNotThrow(() => assembleRules(modules));
});
