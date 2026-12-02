import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./517.ts";

const book = { id: "I9", kind: "item", name: "DIY Spellbook", madeBy: "W15", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const catalog = [flower, book];

const player = (ref: string, state = "living", items: Record<string, number> = {}) =>
  ({ ref, x: 0, y: 0, z: 0, state, hearts: 3, deadDay: state === "living" ? null : 1, items });
const night = (o: any) => rule.night!(makeCtx({ day: 8, catalog, ...o }), { applied: [] } as any) as any[];
// The literal effect, not built with the rule's own call: a grant is (player, entry, count, {once}) (704.1).
const grantTo = (ref: string, id = "I9") => ({ type: "grant", player: ref, entry: id, count: 1, once: "w15-spellbook" });

test("517.1, 517.2: on a night nobody holds it, the book goes to one living player picked at random", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const e = night({ seed: `s${i}`, players: [player("a"), player("b"), player("d", "dead"), player("g", "ghost")] });
    assert.equal(e.length, 1);
    assert.equal(validateEffect(e[0]), null);
    assert.ok(["a", "b"].includes(e[0].player), e[0].player);
    assert.deepEqual(e[0], grantTo(e[0].player));
    seen.add(e[0].player);
  }
  assert.deepEqual([...seen].sort(), ["a", "b"]);
});

test("517.2: the book is found by its commission, whatever its id", () => {
  const e = night({ catalog: [{ ...book, id: "I12" }], players: [player("a")] });
  assert.deepEqual(e, [grantTo("a", "I12")]);
  assert.equal(validateEffect(e[0]), null);
});

test("517.2: nothing while a player or a creature holds the book", () => {
  assert.deepEqual(night({ players: [player("a"), player("b", "living", { I9: 1 })] }), []);
  assert.deepEqual(night({ players: [player("a"), player("d", "dead", { I9: 1 })] }), []);
  assert.deepEqual(night({ players: [player("a")], creatures: [{ id: "c1", entry: "C1", x: 2, y: 2, z: 0, hearts: 3, resting: false, items: { I9: 1 } }] }), []);
});

test("517.2: nothing when no player is living", () => {
  assert.deepEqual(night({ players: [player("d", "dead"), player("g", "ghost")] }), []);
});

test("517: while the DIY Spellbook (W15) is not in the catalog the rule does nothing (703.4)", () => {
  for (const cat of [[], [flower], [{ ...book, madeBy: "W9" }]]) {
    assert.deepEqual(night({ catalog: cat, players: [player("a")] }), []);
  }
});

test("517.3: only the first finder names the book; nothing to say about another item", () => {
  const ctx = makeCtx({ catalog, players: [player("a", "living", { I9: 1 }), player("b")], firstFinders: { I9: "a" } });
  assert.equal(rule.nameItem!(ctx, { ref: "a" }, "I9"), null);
  assert.deepEqual(rule.nameItem!(ctx, { ref: "b" }, "I9"), { error: "Only the DIY Spellbook's first finder can name it (517.3).", status: 403 });
  assert.equal(rule.nameItem!(ctx, { ref: "a" }, "I1"), undefined);
});
test("517.3: nothing to name while the book is not in the catalog (703.4), and nobody names it before there is a first finder", () => {
  assert.equal(rule.nameItem!(makeCtx({ catalog: [flower], players: [player("a")] }), { ref: "a" }, "I9"), undefined);
  assert.equal((rule.nameItem!(makeCtx({ catalog, players: [player("a")] }), { ref: "a" }, "I9") as any).status, 403);
});
