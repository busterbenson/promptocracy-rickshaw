import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule from "./518.ts";

const book = { id: "I9", kind: "item", name: "DIY Spellbook", madeBy: "W15", attrs: {} };
const player = (ref: string, items: Record<string, number> = {}) =>
  ({ ref, x: 0, y: 0, z: 0, state: "living", hearts: 3, deadDay: null, items });
const night = (o: any) => rule.night!(makeCtx({ day: 8, ...o }), { applied: [] } as any) as any[];

test("518.1: with the book held, the rule does nothing yet: no spell, no effect, the book doesn't pass (waits for a power, 107.10)", () => {
  assert.deepEqual(night({ catalog: [book], players: [player("a", { I9: 1 }), player("b")] }), []);
});

test("518.1: while the DIY Spellbook (W15) is not in the catalog the rule does nothing (703.4)", () => {
  assert.deepEqual(night({ catalog: [], players: [player("a"), player("b")] }), []);
});
