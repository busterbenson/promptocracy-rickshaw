import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./404.ts";

const p = (ref: string, state = "living") => ({ ref, x: 0, y: 0, state });
test("404: one living after deaths is Last one standing, naming that player", () => {
  assert.deepEqual(rule.ending!(makeCtx({ players: [p("a"), p("b", "dead"), p("c", "ghost")] }), { died: ["b"] }), { type: "game_over", ending: "last_standing", player: "a", reason: "was the last one living" });
});
test("404: none living is Everyone dead, with nobody named (the last two dying the same night)", () => {
  assert.deepEqual(rule.ending!(makeCtx({ players: [p("a", "dead"), p("b", "dead")] }), { died: ["a", "b"] }), { type: "game_over", ending: "everyone_dead", player: null, reason: "everyone died" });
});
const won = (winner: string) => ({ era: 2, name: null, winner, reason: "r" });
const era = (n: number, champion: string) => ({ era: n, name: null, champion, day: n * 3 });
const night = (info: any) => (rule as any).nightEnd(makeCtx({}), info);
test("404.5 (P130, P140): the Champion when the night began wins the Era again: Title defended, that player wins", () => {
  const out = night({ won: won("a"), champion: "a", eras: [era(1, "a"), era(2, "a")] });
  assert.deepEqual(out, [{ type: "endGame", name: "Title defended", player: "a", reason: "was the Champion when the night began and won the Era again (404.5)" }]);
  assert.equal(validateEffect(out[0]), null);
});
test("404.6 (P134, P140): the winner also won the Era just before: Back to back, that player wins", () => {
  const out = night({ won: won("b"), champion: "a", eras: [era(1, "b"), era(2, "b")] });
  assert.deepEqual(out, [{ type: "endGame", name: "Back to back", player: "b", reason: "won two Eras in a row (404.6)" }]);
  assert.equal(validateEffect(out[0]), null);
});
test("404.5 comes first: a winner who was the Champion and also won the Era before ends it once, as Title defended", () => {
  const out = night({ won: won("a"), champion: "a", eras: [era(1, "a"), era(2, "a")] });
  assert.equal(out.length, 1);
  assert.equal(out[0].name, "Title defended");
});
test("404.5/404.6: no Era decided tonight ends nothing, whoever is Champion", () => {
  assert.deepEqual(night({ won: null, champion: "a", eras: [era(1, "a"), era(2, "a")] }), []);
});
test("404.5/404.6: a new winner (not the Champion, not the Era before's winner) ends nothing", () => {
  assert.deepEqual(night({ won: won("c"), champion: "a", eras: [era(1, "a"), era(2, "b"), era(3, "c")] }), []);
});
test("404.5/404.6: the first Era, with no Champion yet and no Era before it, ends nothing", () => {
  assert.deepEqual(night({ won: won("a"), champion: null, eras: [era(1, "a")] }), []);
});
test("404.6: the Era before was won by someone else, so a win after a gap is not back to back", () => {
  assert.deepEqual(night({ won: won("a"), champion: "b", eras: [era(1, "a"), era(2, "b"), era(3, "a")] }), []);
});
test("404: two or more living: the game goes on", () => {
  assert.equal(rule.ending!(makeCtx({ players: [p("a"), p("b"), p("c", "dead")] }), { died: ["c"] }), null);
});
