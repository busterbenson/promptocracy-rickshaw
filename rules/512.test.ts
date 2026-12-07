import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { ONCE_KEYS, startGrants, FLOWER_ONCE } from "./512.ts";

const pinecone = { id: "I5", kind: "item", name: "Pinecone", madeBy: "W11", attrs: {} };
const wood = { id: "I6", kind: "item", name: "Wood", madeBy: "W11", attrs: {} };
const tree = { id: "I7", kind: "item", name: "Douglas Fir Tree", madeBy: "W11", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const flowerStructure = { id: "S3", kind: "structure", name: "Flower", madeBy: "P33", attrs: { size: "1x1" } };
const catalog = [flower, wood, tree, pinecone];

const player = (ref: string, state = "living") => ({ ref, x: 0, y: 0, z: 0, state, hearts: 3, deadDay: state === "living" ? null : 1, items: {} });
const ctxOf = (o: any) => makeCtx({ day: 6, catalog, ...o });
const onceKept = (startGrants("_", "I5")[0] as any).once === ONCE_KEYS[0];
// The literal effects, not built with the rule's own call: a grant is (player, entry, count, {once}) (704.1).
const grantsOf = (ref: string, id: string) => ONCE_KEYS.map((once) => ({ type: "grant", player: ref, entry: id, count: 1, once }));
const flowerOf = (ref: string, id = "I1") => ({ type: "grant", player: ref, entry: id, count: 1, once: "p73-join-flower" });

test("512.1, 512.2: a player who joins on day 1 starts with 3 Pinecones, each with its own once key, and no Flower", () => {
  const e = rule.onJoin!(ctxOf({ day: 1, players: [player("a")] }), player("n") as any) as any[];
  assert.equal(e.length, 3);
  assert.deepEqual(e, grantsOf("n", "I5"));
  assert.equal(new Set(ONCE_KEYS).size, 3);
});

test("512.1: the Pinecone is found by its commission and its name, whatever its id, not Wood or the tree", () => {
  const e = rule.onJoin!(ctxOf({ catalog: [wood, tree, { ...pinecone, id: "I9" }] }), player("n") as any) as any[];
  assert.deepEqual(e, grantsOf("n", "I9"));
});

test("512.4: a player who joins after day 1 also gets 1 Flower (W4), once ever", () => {
  const e = rule.onJoin!(ctxOf({ day: 2, players: [player("a")] }), player("n") as any) as any[];
  assert.deepEqual(e, [...grantsOf("n", "I5"), flowerOf("n")]);
  for (const x of e) assert.equal(validateEffect(x), null);
  assert.equal(FLOWER_ONCE, "p73-join-flower");
  const later = rule.onJoin!(ctxOf({ day: 13 }), player("m") as any) as any[];
  assert.deepEqual(later.at(-1), flowerOf("m"));
});

test("512.4: the Flower is the item W4 made, whatever its id, never the Flower structure", () => {
  const e = rule.onJoin!(ctxOf({ day: 5, catalog: [pinecone, flowerStructure, { ...flower, id: "I42" }] }), player("n") as any) as any[];
  assert.deepEqual(e.at(-1), flowerOf("n", "I42"));
  const none = rule.onJoin!(ctxOf({ day: 5, catalog: [pinecone, flowerStructure] }), player("n") as any) as any[];
  assert.deepEqual(none, grantsOf("n", "I5"));
});

test("512.4: on day 1 a joiner gets no Flower", () => {
  const e = rule.onJoin!(ctxOf({ day: 1, catalog: [flower] }), player("n") as any) as any[];
  assert.deepEqual(e, []);
});

test("512.3: at night every player already in the game gets 3 Pinecones, under the same once keys as at the join", () => {
  const e = rule.night!(ctxOf({ players: [player("a"), player("d", "dead")] }), { applied: [] }) as any[];
  assert.ok(onceKept, "each start grant carries its once key");
  assert.deepEqual(e, [...grantsOf("a", "I5"), ...grantsOf("d", "I5")]);
});

test("512.4: at night a player already in the game who joined after day 1 gets 1 Flower, under the join's own once key", () => {
  const joined = (ref: string, joinedDay: number | null, state = "living") => ({ ...player(ref, state), joinedDay });
  const e = rule.night!(ctxOf({ day: 13, catalog: [flower, pinecone], players: [joined("a", 0), joined("b", 1), joined("c", 2), joined("d", 9, "dead"), joined("e", null)] }), { applied: [] }) as any[];
  assert.deepEqual(e.filter((x: any) => x.entry === "I1"), [flowerOf("c"), flowerOf("d")], "joined after day 1: day 2 and day 9; not 0, 1 or unknown");
  for (const x of e) assert.equal(validateEffect(x), null);
  assert.equal(e.filter((x: any) => x.entry === "I5").length, 15, "the Pinecones are untouched: 3 for each of 5 players");
});

test("512.4: the night's Flower and the join's Flower are the same once-grant, so nobody gets it more than once", () => {
  const joinFx = rule.onJoin!(ctxOf({ day: 3, catalog: [flower] }), player("c") as any) as any[];
  const nightFx = rule.night!(ctxOf({ day: 4, catalog: [flower], players: [{ ...player("c"), joinedDay: 3 }] }), { applied: [] }) as any[];
  assert.deepEqual(nightFx, joinFx, "the same effect, whose once key the platform skips for a player who already has it");
  assert.equal(nightFx[0].once, FLOWER_ONCE);
});

test("512.4: with the Flower (W4) in the catalog but no Pinecone, a late joiner still gets the night's Flower; without the Flower there is none", () => {
  const e = rule.night!(ctxOf({ day: 13, catalog: [flower], players: [{ ...player("a"), joinedDay: 5 }] }), { applied: [] }) as any[];
  assert.deepEqual(e, [flowerOf("a")]);
  assert.deepEqual(rule.night!(ctxOf({ day: 13, catalog: [pinecone], players: [{ ...player("a"), joinedDay: 5 }] }), { applied: [] }).filter((x: any) => x.entry !== "I5"), []);
});

test("512: while the Pinecone (W11) and the Flower (W4) are not in the catalog the rule does nothing (703.4)", () => {
  for (const cat of [[], [wood, tree], [{ ...pinecone, madeBy: "W9" }, { ...flower, madeBy: "W9" }]]) {
    assert.deepEqual(rule.onJoin!(ctxOf({ catalog: cat }), player("n") as any), []);
    assert.deepEqual(rule.night!(ctxOf({ catalog: cat, players: [player("a")] }), { applied: [] }), []);
  }
});

void effects;
