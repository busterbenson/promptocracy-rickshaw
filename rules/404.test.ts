import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./404.ts";

const p = (ref: string, state = "living") => ({ ref, x: 0, y: 0, state });
test("404: one living after deaths is Last one standing, naming that player", () => {
  assert.deepEqual(rule.ending!(makeCtx({ players: [p("a"), p("b", "dead"), p("c", "ghost")] }), { died: ["b"] }), { type: "game_over", ending: "last_standing", player: "a", reason: "was the last one living" });
});
test("404: none living is Everyone dead, with nobody named (the last two dying the same night)", () => {
  assert.deepEqual(rule.ending!(makeCtx({ players: [p("a", "dead"), p("b", "dead")] }), { died: ["a", "b"] }), { type: "game_over", ending: "everyone_dead", player: null, reason: "everyone died" });
});
test("404.5 (P130) is dormant: an Era won by the player who was already the Champion when that night began ends nothing yet and records no winner", () => {
  const ctx = makeCtx({ players: [p("a"), p("b"), p("c", "dead")], era: { era: 3, name: null, champion: "a", startedDay: 27 }, eraEnded: { era: 2, name: null, champion: "a", day: 26 } } as any);
  assert.equal(rule.ending!(ctx, { died: ["c"] }), null);
  assert.equal((rule as any).night, undefined);
  assert.equal((rule as any).dayEnd, undefined);
});
test("404.6 (P134) is dormant: an Era won by the player who also won the Era just before it ends nothing yet and records no winner", () => {
  const ctx = makeCtx({ players: [p("a"), p("b")], era: { era: 4, name: null, champion: "a", startedDay: 29 }, eraEnded: { era: 3, name: null, champion: "a", day: 28 } } as any);
  assert.equal(rule.ending!(ctx, { died: [] }), null);
  assert.equal((rule as any).night, undefined);
  assert.equal((rule as any).dayEnd, undefined);
});
test("404: two or more living: the game goes on", () => {
  assert.equal(rule.ending!(makeCtx({ players: [p("a"), p("b"), p("c", "dead")] }), { died: ["c"] }), null);
});
