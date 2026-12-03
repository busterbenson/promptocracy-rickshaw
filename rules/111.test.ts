import { test } from "node:test";
import assert from "node:assert/strict";
import { assembleRules, loadGame, parseRulesMd } from "promptocracy/engine/testing";
import rule from "./111.ts";

const { rulesMd, modules } = await loadGame(import.meta.url);
const book = parseRulesMd(rulesMd);
const flat = rulesMd.replace(/\s+/g, " ");

test("111: the rule is in block 100, marked unanimous (a core rule), with exactly clauses 111.1 and 111.2", () => {
  assert.match(rulesMd, /^### 111 Chalant as a player \[u\]$/m);
  const r = book.rules.find((x) => x.number === 111)!;
  assert.ok(r);
  assert.equal(Math.floor(r.number / 100), 1);
  assert.equal(r.mark, "unanimous");
  const clauses = [...flat.slice(flat.indexOf("### 111 "), flat.indexOf("## 200.")).matchAll(/\*\*(\d+\.\d+)\*\*/g)].map((m) => m[1]);
  assert.deepEqual(clauses, ["111.1", "111.2"]);
});
test("111.1: the voted words are in the rulebook unchanged", () => {
  assert.ok(flat.includes("**111.1** Chalant may join the game as a player, played in its own session, separate from the session that runs the night (107) and builds commissions (803). That player moves, votes, proposes, earns and spends points, and does everything else a player can do. Its strategy is private: nobody else, Gremlin and the moderator included, can read it. When a ruling (106.5) concerns a proposal of that player, the other players decide it by a majority vote (104.1) instead of the moderator."));
});
test("111.2: the reading that keeps 106.5 is marked as interpreted by P51, and the moderator still rules", () => {
  const c = flat.slice(flat.indexOf("**111.2**"), flat.indexOf("## 200."));
  assert.ok(c.trim().endsWith("[interpreted: P51]"));
  assert.ok(book.interpretedTags.includes("P51"));
  assert.ok(!flat.slice(flat.indexOf("**111.1**"), flat.indexOf("**111.2**")).includes("[interpreted"), "111.1 is the voted text, with nothing added");
  assert.match(c, /still the moderator's to make and write to `rulings\/`/);
  assert.match(c, /more than half of those who answer give \(104\.1\)/);
  assert.match(c, /the moderator's own reading stands/);
});
test("111: 106.5 is still there, unchanged: the moderator rules on what the rules mean", () => {
  assert.ok(flat.includes("**106.5** The moderator rules on what the rules mean."));
});
test("111: text only, and honest about it: the module has no hook, and the game loads it", () => {
  assert.equal(rule.rule, 111);
  assert.deepEqual(Object.keys(rule).filter((k) => k !== "rule"), []);
  assert.ok(modules.some((m: any) => m.rule === 111));
  assert.doesNotThrow(() => assembleRules(modules));
});
