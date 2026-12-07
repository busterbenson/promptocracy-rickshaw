import { test } from "node:test";
import assert from "node:assert/strict";
import { assembleRules, loadGame, makeCtx, parseRulesMd } from "promptocracy/engine/testing";
import rule, { barItems, inventoryBarFeature } from "./209.ts";

const { rulesMd, modules } = await loadGame(import.meta.url);
const flat = rulesMd.replace(/\s+/g, " ");

const feature = { id: "F3", kind: "feature", name: "Inventory Bar", madeBy: "W20", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const pinecone = { id: "I5", kind: "item", name: "Pinecone", madeBy: "W11", attrs: {} };

test("209.1: the voted words are in the rulebook unchanged, under a majority heading", () => {
  assert.match(rulesMd, /^### 209 The Inventory Bar \[m\]$/m);
  assert.ok(flat.includes("**209.1** A logged-in player sees the Inventory Bar below the board, showing the items they hold (512.2) in a sideways scrolling row they can reorder by dragging; clicking a usable item lets them pick an action, then a target, and only targets the item can be used on can be picked."));
  const r = parseRulesMd(rulesMd).rules.find((x: any) => x.number === 209)!;
  assert.equal(r.mark, "majority");
});
test("209.2 and 209.3 are marked as interpreted by W20; 209.1 has nothing added", () => {
  const c1 = flat.slice(flat.indexOf("**209.1**"), flat.indexOf("**209.2**"));
  assert.ok(!c1.includes("[interpreted"));
  for (const [a, b] of [["**209.2**", "**209.3**"], ["**209.3**", "## 300."]]) {
    assert.ok(flat.slice(flat.indexOf(a), flat.indexOf(b)).trim().endsWith("[interpreted: W20]"), a);
  }
});
test("209.2: with the feature in the catalog, the rule finds the Inventory Bar entry (W20)", () => {
  const ctx = makeCtx({ day: 13, catalog: [flower, feature], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(inventoryBarFeature(ctx)?.id, "F3");
});
test("209.2: without it, the rule has nothing to act on (703.4)", () => {
  const ctx = makeCtx({ day: 13, catalog: [flower], players: [{ ref: "a", x: 0, y: 0 }] });
  assert.equal(inventoryBarFeature(ctx), null);
});
test("209.1: with the feature, the bar's row is the items the player holds (512.2)", () => {
  const ctx = makeCtx({ day: 13, catalog: [flower, pinecone, feature], players: [
    { ref: "a", x: 0, y: 0, items: { I1: 2, I5: 0 }, acquired: { I1: [11, 12] } },
    { ref: "b", x: 1, y: 1, items: { I5: 3 }, acquired: { I5: [1, 1, 1] } },
  ] });
  assert.deepEqual(barItems(ctx, "a"), [{ entry: "I1", count: 2 }]);
  assert.deepEqual(barItems(ctx, "b"), [{ entry: "I5", count: 3 }]);
  assert.deepEqual(barItems(ctx, "nobody"), []);
});
test("209.1: without the feature, there is no bar and no row (703.4)", () => {
  const ctx = makeCtx({ day: 13, catalog: [flower, pinecone], players: [{ ref: "a", x: 0, y: 0, items: { I1: 2 }, acquired: { I1: [11, 12] } }] });
  assert.deepEqual(barItems(ctx, "a"), []);
});
test("209: the bar is part of the site, not the board: the module has no hook and changes nothing in play (dormant until the site can show it)", () => {
  assert.equal(rule.rule, 209);
  assert.deepEqual(Object.keys(rule).filter((k) => k !== "rule"), []);
  assert.ok(modules.some((m: any) => m.rule === 209));
  assert.doesNotThrow(() => assembleRules(modules));
});
