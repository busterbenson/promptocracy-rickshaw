import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./605.ts";

const blob = { x: 0, y: 0, z: 0 };
const p = (ref: string, x: number, y: number, o: any = {}) => ({ ref, x, y, z: 0, state: "living", ...o });

test("605: the module acts only after an action (605.1, 605.2), never at night or on whether an action may happen", () => {
  assert.equal(rule.rule, 605);
  assert.equal(rule.night, undefined);
  assert.equal(rule.actionAllowed, undefined);
});

// 605.2: points for the living players next to a hostile creature when it dies.
const flowerEntry = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const hostile = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } };
const neutral = { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { hearts: 3, temper: "neutral" } };
const heartless = { id: "C21", kind: "creature", name: "Wisp", attrs: { temper: "hostile" } };
const catalog = [flowerEntry, hostile, neutral, heartless];
const cr = (o: any = {}) => ({ id: 4, entry: "C1", x: 0, y: 0, z: 0, hearts: 1, resting: false, items: {}, ...o });
const flankers = [p("a", 1, 0), p("b", -1, 0)];
const after = (action: any, o: any = {}) =>
  rule.afterAction!(makeCtx({ day: 5, catalog: o.catalog ?? catalog, creatures: o.creatures ?? [cr()], players: o.players ?? flankers }) as any, { ref: "a" } as any, action) as any[];
const strike = { kind: "strike", creature: 4 };
const feed = { kind: "give_creature", creature: 4, entry: "I1" };
const pts = (player: string) => ({ type: "points", player, delta: 3, reason: "next to a hostile creature when it died (605.2)" });

test("605.2: a punch that takes a flanked hostile creature's last heart gives each living player next to it 3 points", () => {
  const out = after(strike);
  assert.deepEqual(out, [pts("a"), pts("b")]);
  for (const e of out) assert.equal(validateEffect(e), null);
});
test("605.2: so does a Flower (W4) that takes its last heart (609.1)", () => {
  assert.deepEqual(after(feed), [pts("a"), pts("b")]);
  assert.deepEqual(after({ ...feed, creature: cr() }), [pts("a"), pts("b")]);   // the creature handed whole
});
test("605.2: every living player next to it scores, not only the two flankers; a player farther off, or not living, doesn't", () => {
  const players = [...flankers, p("c", 1, 1), p("d", 2, 0), p("e", 0, 1, { state: "dead", deadDay: 1 }), p("f", 0, -1, { state: "ghost", deadDay: 1 }), p("g", 0, 1, { z: 1 })];
  assert.deepEqual(after(strike, { players }), [pts("a"), pts("b"), pts("c")]);
});
test("605.2 with 601.3 (Buster 12-08: any rule that takes the last heart kills): an unflanked lone punch at a 1-heart hostile creature kills it, and the players next to it score", () => {
  assert.deepEqual(after(strike, { players: [p("a", 1, 0)] }), [pts("a")]);                         // one player, nobody flanks
  assert.deepEqual(after(strike, { players: [p("a", 1, 0), p("b", 0, 1)] }), [pts("a"), pts("b")]);   // adjacent sides: not a flank, still dies
  assert.deepEqual(after(strike, { players: [p("a", 1, 0), p("b", 0, 1), p("c", 1, 1)] }), [pts("a"), pts("b"), pts("c")]);
});
test("605.2 with 601.3: an unflanked Flower (W4) at 1 heart kills a hostile creature too, and the players next to it score", () => {
  assert.deepEqual(after(feed, { players: [p("a", 1, 0)] }), [pts("a")]);
  assert.deepEqual(after(feed, { players: [p("a", 1, 0), p("b", 0, 1)] }), [pts("a"), pts("b")]);
});
test("605.2: nothing while the creature doesn't die: more than 1 heart left", () => {
  assert.deepEqual(after(strike, { creatures: [cr({ hearts: 2 })] }), []);
  assert.deepEqual(after(strike, { creatures: [cr({ hearts: 2 })], players: [p("a", 1, 0)] }), []);
});
test("605.2: a move that completes no flank takes no heart and gives no points", () => {
  assert.deepEqual(after({ kind: "move", to: { x: 1, y: 1, z: 0 } }), []);
});
test("605.2: nothing for a neutral creature, or one with no hearts in the catalog (601.2)", () => {
  assert.deepEqual(after(strike, { creatures: [cr({ entry: "C12" })] }), []);
  assert.deepEqual(after(strike, { creatures: [cr({ entry: "C21", hearts: null })] }), []);
});
test("605.2: a give of another item, or a Flower with no Flower in the catalog, kills nothing", () => {
  assert.deepEqual(after({ ...feed, entry: "I2" }, { players: [p("a", 1, 0)] }), []);                  // no flank: nothing dies
  assert.deepEqual(after(feed, { catalog: [hostile], players: [p("a", 1, 0)] }), []);
});
test("605.2: other actions, and a creature not on the board, are not this rule's", () => {
  assert.deepEqual(after({ kind: "move", to: { x: 1, y: 1, z: 0 } }), []);
  assert.deepEqual(after({ kind: "strike_player", target: "b" }, { players: [p("a", 1, 0), p("b", 0, 1)] }), []);   // no flank, nothing here
  assert.deepEqual(after({ kind: "strike", creature: 99 }, { players: [p("a", 1, 0)] }), []);
});

// 605.1: two living players on opposite sides of a creature with 1 heart (a straight line through it, each next to it, 602.2) kill it. The engine's board in afterAction is the board
// BEFORE the move, so the mover stands where it was and action.to says where it goes.
const neutral1 = { id: "C12", kind: "creature", name: "Pancake", madeBy: "W2", attrs: { hearts: 3, temper: "neutral" } };
const catalog2 = [flowerEntry, hostile, neutral1, heartless];
const moveTo = (x: number, y: number) => ({ kind: "move", to: { x, y, z: 0 } });
const hurt = (id = 4) => ({ type: "hurt", creature: id, hearts: 1 });
const FLANK = "flanked by two living players (605.1)";
const flankAfter = (action: any, o: any = {}) => after(action, { catalog: catalog2, ...o });
const mover = p("a", 3, 3);   // far off before the move
const partner = p("b", -1, 0);

test("605.1: a move that completes a flank kills a 1-heart hostile creature, and 605.2 pays both flankers", () => {
  const out = flankAfter(moveTo(1, 0), { players: [mover, partner] });
  assert.deepEqual(out, [hurt(), pts("a"), pts("b")]);
  for (const e of out) assert.equal(validateEffect(e), null);
});
test("605.1: a neutral creature with 1 heart dies the same way, and nobody scores (605.2 is for hostile creatures)", () => {
  const out = flankAfter(moveTo(1, 0), { players: [mover, partner], creatures: [cr({ entry: "C12" })] });
  assert.deepEqual(out, [hurt()]);
  assert.equal(validateEffect(out[0]), null);
});
test("605.1: a creature with 2 or more hearts is untouched by a flank", () => {
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, partner], creatures: [cr({ hearts: 2 })] }), []);
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, partner], creatures: [cr({ hearts: 3 })] }), []);
});
test("605.1: every straight line counts, diagonals included (the geometry the old 605.1 used)", () => {
  assert.deepEqual(flankAfter(moveTo(1, 1), { players: [mover, p("b", -1, -1)] }), [hurt(), pts("a"), pts("b")]);
  assert.deepEqual(flankAfter(moveTo(0, 1), { players: [mover, p("b", 0, -1)] }), [hurt(), pts("a"), pts("b")]);
  assert.deepEqual(flankAfter(moveTo(1, -1), { players: [mover, p("b", -1, 1)] }), [hurt(), pts("a"), pts("b")]);
});
test("605.1: not a straight line through the creature, not each next to it, or not on its level: no kill", () => {
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, p("b", 0, 1)] }), []);     // adjacent sides, an L
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, p("b", -1, 1)] }), []);    // knight-ish: not opposite
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, p("b", -2, 0)] }), []);    // one is not next to it
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, p("b", -1, 0, { z: 1 })] }), []);   // another level
  assert.deepEqual(flankAfter(moveTo(2, 0), { players: [mover, partner] }), []);          // the mover stops 2 away
});
test("605.1: a flanker who is dead or a Ghost does not count", () => {
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, p("b", -1, 0, { state: "dead", deadDay: 1 })] }), []);
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, p("b", -1, 0, { state: "ghost", deadDay: 1 })] }), []);
});
test("605.1: the mover is read at the tile it moves to, not the one it leaves", () => {
  // a stood at (1,0) and flanked with b; the move to (1,1) breaks the line, so nothing dies
  assert.deepEqual(flankAfter(moveTo(1, 1), { players: [p("a", 1, 0), partner] }), []);
  // a stood off the line and the move completes it
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [p("a", 1, 1), partner] }), [hurt(), pts("a"), pts("b")]);
});
test("605.1: only the flanked 1-heart creature is hurt; points go to the players next to that creature", () => {
  const creatures = [cr(), cr({ id: 5, x: 10, y: 10 }), cr({ id: 6, x: 0, y: 0, hearts: 2 })];
  const out = flankAfter(moveTo(1, 0), { players: [mover, partner, p("c", 0, 1)], creatures: [cr(), cr({ id: 5, x: 10, y: 10 })] });
  assert.deepEqual(out, [hurt(), pts("a"), pts("b"), pts("c")]);
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, partner], creatures: [creatures[1], creatures[2]] }), []);
});
test("605.1: a creature with no hearts in the catalog (601.2) or no heart count is not hurt", () => {
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, partner], creatures: [cr({ entry: "C21", hearts: null })] }), []);
  assert.deepEqual(flankAfter(moveTo(1, 0), { players: [mover, partner], creatures: [cr({ entry: "C21" })] }), []);
});
test("605.1: a punch or a Flower that takes the last heart is not hurt a second time", () => {
  const players = [p("a", 1, 0), partner];
  for (const action of [strike, feed]) {
    const out = flankAfter(action, { players });
    assert.equal(out.filter((e: any) => e.type === "hurt").length, 0);
    assert.deepEqual(out, [pts("a"), pts("b")]);   // 605.2 as before
  }
});
test("605.1: any action completes the check, but another creature's flank is not hidden by a punch at this one", () => {
  const creatures = [cr(), cr({ id: 5, x: 10, y: 10, hearts: 1 })];
  const players = [p("a", 1, 0), partner, p("c", 11, 10), p("d", 9, 10)];
  assert.deepEqual(flankAfter(strike, { players, creatures }), [pts("a"), pts("b"), hurt(5), pts("c"), pts("d")]);
});
test("605.1: a struck player who dies from the blow no longer flanks", () => {
  const players = [p("a", 1, 0), p("b", -1, 0, { hearts: 1 })];
  assert.deepEqual(flankAfter({ kind: "strike_player", target: "b" }, { players }), []);
  const players2 = [p("a", 1, 0), p("b", -1, 0, { hearts: 3 })];
  assert.deepEqual(flankAfter({ kind: "strike_player", target: "b" }, { players: players2 }), [hurt(), pts("a"), pts("b")]);
});
test("605.1: an action at the flanked creature that takes no heart does not shield it: another item, or a Flower given to a neutral creature", () => {
  const players = [p("a", 1, 0), partner];
  assert.deepEqual(flankAfter({ ...feed, entry: "I2" }, { players }), [hurt(), pts("a"), pts("b")]);                         // some other item, hostile creature
  assert.deepEqual(flankAfter(feed, { players, creatures: [cr({ entry: "C12" })] }), [hurt()]);                              // a Flower, neutral creature: 609 takes nothing
  assert.deepEqual(flankAfter({ ...feed, entry: "I2" }, { players, creatures: [cr({ entry: "C12" })] }), [hurt()]);
});
test("605.1: two flanked 1-heart creatures die together; each hostile one pays the players next to it", () => {
  const creatures = [cr(), cr({ id: 5, x: 0, y: 2 })];
  const players = [mover, partner, p("c", 0, 3), p("d", 0, 1)];
  assert.deepEqual(flankAfter(moveTo(1, 0), { players, creatures }), [hurt(4), pts("a"), pts("b"), pts("d"), hurt(5), pts("c"), pts("d")]);
});
test("605.1: a move that leaves one flank and completes another kills only the second creature", () => {
  const creatures = [cr(), cr({ id: 5, x: 10, y: 0 })];
  const players = [p("a", 1, 0), p("b", -1, 0), p("c", 9, 0)];
  assert.deepEqual(flankAfter(moveTo(11, 0), { players, creatures }), [hurt(5), pts("a"), pts("c")]);
});
test("605.1: a punch at a flanked 1-heart neutral creature leaves the hurt to 618 (not hurt twice, no points); a Flower with no W4 in the catalog takes no heart, so the flank does", () => {
  const players = [p("a", 1, 0), partner];
  assert.deepEqual(flankAfter(strike, { players, creatures: [cr({ entry: "C12" })] }), []);
  assert.deepEqual(flankAfter(feed, { players, catalog: [hostile] }), [hurt(), pts("a"), pts("b")]);
});
