import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./202.ts";
import r504 from "./504.ts";

const me = { ref: "a", x: 0, y: 0 };
const moves = (n: number, player = "a") => Array.from({ length: n }, (_, i) => ({ player, from: { x: i, y: 0, z: 0 } }));
const today = (n: number, player = "a") => ({ gives: [], pickups: [], moves: moves(n, player), strikes: [] });
const left = (n: number, player = "a") => Array.from({ length: n }, (_, i) => ({ x: i, y: 0, z: 0, player }));
const TOO_MANY = { error: "You already moved 10 times today.", status: 409 };

test("202.2: a first move today is fine", () => {
  assert.equal(rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: false }, today: today(0), leftToday: [] }), { ref: "a" }, { kind: "move" }), null);
});
test("202.2 (P94): a 2nd through a 10th move the same day are fine", () => {
  for (let n = 1; n <= 9; n++) {
    const ctx = makeCtx({ players: [me], turn: { moved: true }, today: today(n), leftToday: left(n) });
    assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "move" }), null, `after ${n}`);
  }
});
test("202.2 (P94): a 4th move is no longer refused", () => {
  assert.equal(rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: true }, today: today(3), leftToday: left(3) }), { ref: "a" }, { kind: "move" }), null);
});
test("202.2 (P94): an 11th move the same day is refused with a 409", () => {
  const r = rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: true }, today: today(10), leftToday: left(10) }), { ref: "a" }, { kind: "move" });
  assert.deepEqual(r, TOO_MANY);
});
test("202.2: the moves are counted from ctx.leftToday too, and only the acting player's", () => {
  assert.deepEqual(rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: true }, leftToday: left(10) }), { ref: "a" }, { kind: "move" }), TOO_MANY);
  assert.equal(rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: false }, today: today(10, "b"), leftToday: left(10, "b") }), { ref: "a" }, { kind: "move" }), null);
});
test("202.2: with only turn.moved known (the light question), one move made still leaves more", () => {
  assert.equal(rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: true } }), { ref: "a" }, { kind: "move" }), null);
});
test("202.2: undoing your moves is dormant: an undo is no action this rule knows, and the 10 moves made still count", () => {
  const ctx = makeCtx({ players: [me], turn: { moved: true }, today: today(10), leftToday: left(10) });
  assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "undo_move" } as any), null);
  assert.equal((rule as any).afterAction, undefined);
  assert.deepEqual(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "move" }), TOO_MANY);
});
test("202: having moved 10 times does not stop a proposal", () => {
  assert.equal(rule.actionAllowed!(makeCtx({ players: [me], turn: { moved: true }, today: today(10), leftToday: left(10) }), { ref: "a" }, { kind: "propose" }), null);
});

test("202.2: with the move distance at 1 each move is 1 space, diagonals included, but not 2", () => {
  const ask = (to: any) => r504.actionAllowed!(makeCtx({ players: [me], settings: { "turn.move_distance": 1 } }), { ref: "a" }, { kind: "move", to });
  assert.equal(ask({ x: 0, y: 1, z: 0 }), null);
  assert.equal(ask({ x: 1, y: 1, z: 0 }), null);
  assert.equal(ask({ x: -1, y: -1, z: 0 }), null);
  assert.match(ask({ x: 2, y: 0, z: 0 })!.error, /not within 1 step of you/);
});

test("202: a dead player can't move, propose or end their turn (603.1, 403)", () => {
  const ctx = makeCtx({ players: [{ ref: "a", x: 0, y: 0, state: "dead", deadDay: 1 }] });
  for (const kind of ["move", "propose", "end_turn"] as const) {
    assert.deepEqual(rule.actionAllowed!(ctx, { ref: "a" }, { kind }), { error: "You're dead (603.1).", status: 403 });
  }
});
test("202: a Ghost has its turn (604.1) and can move (202.5)", () => {
  const ctx = makeCtx({ players: [{ ref: "a", x: 0, y: 0, state: "ghost", deadDay: 1 }] });
  assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "move" }), null);
});
