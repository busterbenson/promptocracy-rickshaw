import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./206.ts";

const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const player = (ref: string, state = "living") => ({ ref, x: 0, y: 0, z: 0, state, hearts: 3, deadDay: state === "living" ? null : 1 });
const night = (o: any) => rule.night!(makeCtx({ day: 6, ...o }), { applied: [] }) as any[];

test("206.1: each living player gets 1 Flower (W4)", () => {
  assert.deepEqual(night({ catalog: [flower], players: [player("a"), player("b")] }), [effects.grant("a", "I1"), effects.grant("b", "I1")]);
});
test("206.1: dead players and Ghosts get none", () => {
  assert.deepEqual(night({ catalog: [flower], players: [player("a"), player("d", "dead"), player("g", "ghost")] }), [effects.grant("a", "I1")]);
});
test("206.1: the Flower is found by its commission, whatever its id", () => {
  assert.deepEqual(night({ catalog: [{ ...flower, id: "I7" }], players: [player("a")] }), [effects.grant("a", "I7")]);
});
test("206.1: nothing while no entry W4 made is in the catalog (703.4), and nothing from another commission's item", () => {
  assert.deepEqual(night({ catalog: [], players: [player("a")] }), []);
  assert.deepEqual(night({ catalog: [{ ...flower, madeBy: "W9" }], players: [player("a")] }), []);
});
test("206.2: given every night, one each, with no once-ever limit", () => {
  const a = night({ catalog: [flower], players: [player("a")] });
  const b = night({ catalog: [flower], players: [player("a")] });
  assert.deepEqual(a, b);
  assert.equal(a.length, 1);
});
