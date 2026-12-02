import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./518.ts";

const book = { id: "I9", kind: "item", name: "DIY Spellbook", madeBy: "W15", attrs: {} };
const player = (ref: string, items: Record<string, number> = {}, state = "living") =>
  ({ ref, x: 0, y: 0, z: 0, state, hearts: 3, deadDay: state === "living" ? null : 1, items });
const written = (id: number, caster: string, effect: string) => ({ id, entry: "I9", caster, effect, target: null, castNight: null });
const active = (id: number, target: string, effect: string) => ({ id, entry: "I9", caster: "z", effect, target, castNight: 7 });
const night = (o: any) => rule.night!(makeCtx({ day: 8, catalog: [book], ...o }), { applied: [] } as any) as any[];
const base = { players: [player("a", { I9: 1 }), player("b"), player("c"), player("d")], firstFinders: { I9: "a" } };
// The literal effects, not built with the rule's own calls (a moveItem is (entry, from, to), a castSpell (spell, target)).
const pass = (from: string, to: string) => ({ type: "moveItem", entry: "I9", from, to });
const cast = (id: number, target: string | null) => ({ type: "castSpell", spell: id, target });

test("518.1: only a living player holding the book writes a spell; nothing to say about another item (703.4: nor while the book is not in the catalog)", () => {
  const ctx = makeCtx({ catalog: [book], players: [player("a", { I9: 1 }), player("b"), player("d", { I9: 1 }, "dead")] });
  assert.equal(rule.writeSpell!(ctx, { ref: "a" }, "I9"), null);
  assert.equal((rule.writeSpell!(ctx, { ref: "b" }, "I9") as any).status, 403);
  assert.equal((rule.writeSpell!(ctx, { ref: "d" }, "I9") as any).status, 403);
  assert.equal(rule.writeSpell!(ctx, { ref: "a" }, "I1"), undefined);
  assert.equal(rule.writeSpell!(makeCtx({ catalog: [], players: [player("a")] }), { ref: "a" }, "I9"), undefined);
});

test("518.3: a written spell is cast: the book passes to a random living player other than its writer and its first finder", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const e = night({ ...base, seed: `s${i}`, players: [player("a"), player("b", { I9: 1 }), player("c"), player("d"), player("g", {}, "ghost"), player("x", {}, "dead")], spells: [written(1, "b", "no_give")] });
    assert.equal(e.length, 2);
    assert.ok(e.every((x) => validateEffect(x) === null));
    assert.deepEqual(e[0], pass("b", e[0].to));
    assert.deepEqual(e[1], cast(1, e[0].to));
    seen.add(e[0].to);
  }
  assert.deepEqual([...seen].sort(), ["c", "d"], "never the writer (b), the first finder (a), a Ghost or the dead");
});

test("518.3: the good effects that are given at once: +1 point, 1 heart back; the unpleasant one: -1 point", () => {
  const ctx = { ...base, spells: [written(1, "a", "points_up")], seed: "t" };
  const e = night(ctx);
  assert.deepEqual(e.map((x) => x.type), ["moveItem", "castSpell", "points"]);
  assert.equal(e[2].delta, 1);
  assert.equal(e[2].player, e[0].to);
  assert.ok(e.every((x) => validateEffect(x) === null));
  assert.deepEqual(night({ ...ctx, spells: [written(1, "a", "points_down")] }).map((x) => x.type === "points" ? x.delta : x.type), ["moveItem", "castSpell", -1]);
  const h = night({ ...ctx, spells: [written(1, "a", "heal")] });
  assert.deepEqual(h.map((x) => x.type), ["moveItem", "castSpell", "heal"]);
  assert.equal(h[2].hearts, 1);
  assert.equal(validateEffect(h[2]), null);
});

test("518.3: the other effects are carried out by the rules they touch: casting them adds no effect of its own", () => {
  for (const effect of ["extra_step", "fewer_step", "bite_safe", "no_give"]) assert.deepEqual(night({ ...base, spells: [written(1, "a", effect)], seed: "t" }).map((x) => x.type), ["moveItem", "castSpell"], effect);
});

test("518.3: with nobody to pass to (only the writer and the first finder are living) the spell lands on no one and the book stays", () => {
  const e = night({ players: [player("a"), player("b", { I9: 1 })], firstFinders: { I9: "a" }, spells: [written(1, "b", "heal")] });
  assert.deepEqual(e, [cast(1, null)]);
  assert.equal(validateEffect(e[0]), null);
});

test("518.3: a spell whose writer no longer holds the book (or is not living) waits; a spell for another item is not this rule's", () => {
  assert.deepEqual(night({ ...base, players: [player("a"), player("b"), player("c")], spells: [written(1, "b", "heal")] }), []);
  assert.deepEqual(night({ ...base, spells: [{ ...written(1, "a", "heal"), entry: "I1" }] }), []);
});

test("518.3: no spell written, nothing happens; while the book is not in the catalog the rule does nothing (703.4)", () => {
  assert.deepEqual(night({ ...base }), []);
  assert.deepEqual(rule.night!(makeCtx({ day: 8, catalog: [], players: base.players, spells: [written(1, "a", "heal")] }), { applied: [] } as any), []);
});

test("518.2: safe from creature bites: only the player a bite_safe spell landed on, only while it is active", () => {
  const creature = { id: 1, entry: "C1", x: 0, y: 0, z: 0, hearts: 3, resting: false, items: {} };
  const ctx = makeCtx({ day: 8, catalog: [book], players: base.players, spells: [active(1, "b", "bite_safe"), active(2, "c", "no_give")] });
  assert.equal((rule.biteAllowed!(ctx, creature as any, ctx.players.find((p) => p.ref === "b")!) as any).error.length > 0, true);
  assert.equal(rule.biteAllowed!(ctx, creature as any, ctx.players.find((p) => p.ref === "c")!), null);
  assert.equal(rule.biteAllowed!(ctx, creature as any, ctx.players.find((p) => p.ref === "d")!), null);
  const over = makeCtx({ day: 9, catalog: [book], players: base.players, spells: [active(1, "b", "bite_safe")] });
  assert.equal(rule.biteAllowed!(over, creature as any, over.players.find((p) => p.ref === "b")!), null, "a spell cast on night 7 is over by day 9");
});

test("518.2: can't give items: a player under that spell gives no item, whichever; others are not stopped (undefined: no say)", () => {
  const ctx = makeCtx({ day: 8, catalog: [book], players: base.players, spells: [active(1, "b", "no_give")] });
  assert.equal((rule.giveItem!(ctx, { ref: "b" }, "c", "I1") as any).status, 409);
  assert.equal((rule.giveItem!(ctx, { ref: "b" }, "c", "I9") as any).status, 409);
  assert.equal(rule.giveItem!(ctx, { ref: "c" }, "b", "I1"), undefined);
});

test("518.2: can't give items covers gifts to creatures: the player under the spell can't give a creature anything; others are not stopped", () => {
  const ctx = makeCtx({ day: 8, catalog: [book], players: base.players, spells: [active(1, "b", "no_give")] });
  assert.equal((rule.giveCreature!(ctx, { ref: "b" } as any, 1, "I1") as any).status, 409);
  assert.equal(rule.giveCreature!(ctx, { ref: "c" } as any, 1, "I1"), undefined);
  const over = makeCtx({ day: 9, catalog: [book], players: base.players, spells: [active(1, "b", "no_give")] });
  assert.equal(rule.giveCreature!(over, { ref: "b" } as any, 1, "I1"), undefined, "over by day 9");
});

test("518.4: a book held by a dead player passes to a random living player other than the first finder, carrying no spell", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 40; i++) {
    const e = night({ ...base, seed: `d${i}`, players: [player("a"), player("b", { I9: 1 }, "dead"), player("c"), player("d"), player("g", {}, "ghost"), player("x", {}, "dead")] });
    assert.equal(e.length, 1);
    assert.deepEqual(e[0], pass("b", e[0].to));
    assert.equal(validateEffect(e[0]), null);
    seen.add(e[0].to);
  }
  assert.deepEqual([...seen].sort(), ["c", "d"], "never the first finder (a), a Ghost or the dead");
});

test("518.4: a spell the dead holder wrote but never cast lands on no one, and the book still passes", () => {
  const e = night({ ...base, seed: "t", players: [player("a"), player("b", { I9: 1 }, "dead"), player("c")], spells: [written(1, "b", "points_up")] });
  assert.deepEqual(e, [cast(1, null), pass("b", "c")]);
  assert.ok(e.every((x) => validateEffect(x) === null));
});

test("518.4: nobody qualifies (only the first finder is living): the book stays; a living holder's book is not touched by this", () => {
  assert.deepEqual(night({ ...base, players: [player("a"), player("b", { I9: 1 }, "dead")] }), []);
  assert.deepEqual(night({ ...base, players: [player("a"), player("b", { I9: 1 }), player("c")] }), []);
});

test("518.4: a dead holder's unsent spell is settled even when nobody can take the book (it stays)", () => {
  const e = night({ ...base, players: [player("a"), player("b", { I9: 1 }, "dead")], spells: [written(1, "b", "heal")] });
  assert.deepEqual(e, [cast(1, null)]);
});
