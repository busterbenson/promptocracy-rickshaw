import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./624.ts";

const fairy = { id: "C17", kind: "creature", name: "Water Fairy", madeBy: "W29", attrs: { hearts: 3, temper: "neutral" } };
const water = { id: "I12", kind: "item", name: "Water of Rest", madeBy: "W29", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", madeBy: null, attrs: { hearts: 3, temper: "hostile" } };
const catalog = [blob, fairy, water];
const era = { era: 2, name: null, champion: "b", startedDay: 20 };
const player = (ref: string, x: number, y: number, state = "living", z = 0) => ({ ref, x, y, z, state, hearts: 3, deadDay: null, items: {} });
const at = (x: number, y: number, entry = "C17", id = 1, z = 0) => ({ id, entry, x, y, z, hearts: 3, resting: false, items: {} });

const ctxOf = (o: any) =>
  makeCtx({
    day: 25,
    catalog: o.catalog ?? catalog,
    creatures: o.creatures ?? [at(10, 0)],
    players: o.players ?? [player("a", 9, 0, o.state ?? "living")],
    era: o.era === undefined ? era : o.era,
  } as any);
const move = (o: any = {}) =>
  rule.afterAction!(ctxOf(o), { ref: "a" } as any, { kind: o.kind ?? "move", to: o.to ?? { x: 9, y: 0, z: 0 } } as any) as any[];
const night = (o: any = {}) => rule.night!(ctxOf(o), { applied: [] } as any) as any[];

const waterFor = (ref: string, entry = "I12", once = "w29-water-of-rest-era-2") => ({ type: "grant", player: ref, entry, count: 1, once });

test("624.1: a living player whose move ends next to the Water Fairy gets one Water of Rest, once in this Era", () => {
  const out = move();
  assert.deepEqual(out, [waterFor("a")]);
  assert.equal(validateEffect(out[0]), null);
});

test("624.2: next to includes diagonals and means on her level, 1 step away", () => {
  assert.deepEqual(move({ to: { x: 9, y: 1, z: 0 } }), [waterFor("a")]);
  assert.deepEqual(move({ to: { x: 8, y: 0, z: 0 } }), []);
  assert.deepEqual(move({ to: { x: 9, y: 0, z: 1 } }), []);
  assert.deepEqual(move({ to: { x: 10, y: 0, z: 0 } }), []);
});

test("624.2: the once id names the Era, so the next Era gives one again", () => {
  const out = move({ era: { era: 3, name: "Rain", champion: "a", startedDay: 30 } });
  assert.deepEqual(out, [waterFor("a", "I12", "w29-water-of-rest-era-3")]);
  assert.equal(validateEffect(out[0]), null);
});

test("624.1: only a living player gets it; other actions and other creatures give nothing", () => {
  assert.deepEqual(move({ state: "ghost" }), []);
  assert.deepEqual(move({ state: "dead" }), []);
  assert.deepEqual(move({ kind: "give_creature" }), []);
  assert.deepEqual(move({ creatures: [at(10, 0, "C1")] }), []);
});

test("624.2: at night each living player next to her gets one, once in this Era", () => {
  const out = night({ players: [player("a", 9, 0), player("b", 11, 1), player("c", 12, 0), player("d", 10, 1, "dead")] });
  assert.deepEqual(out, [waterFor("a"), waterFor("b")]);
  for (const e of out) assert.equal(validateEffect(e), null);
});

test("703.4: with no Water Fairy or no Water of Rest in the catalog, her off the board, or no Era yet, the rule does nothing", () => {
  for (const o of [{ catalog: [blob, water] }, { catalog: [blob, fairy] }, { creatures: [] }, { era: null }]) {
    assert.deepEqual(move(o), []);
    assert.deepEqual(night(o), []);
  }
});

test("624.2: the entries are found by their commission (W29), whatever their ids", () => {
  const out = move({ catalog: [blob, { ...fairy, id: "C40" }, { ...water, id: "I40" }], creatures: [at(10, 0, "C40")] });
  assert.deepEqual(out, [waterFor("a", "I40")]);
});
