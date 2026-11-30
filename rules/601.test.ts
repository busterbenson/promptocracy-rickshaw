import { test } from "node:test";
import assert from "node:assert/strict";
import rule, { attributes } from "./601.ts";
import rule602, { attributes as a602 } from "./602.ts";

test("601: defines hearts for creatures, with words for a creature that has none (601.2)", () => {
  assert.equal(rule.rule, 601);
  assert.deepEqual(attributes.map((a) => [a.key, a.type, a.kinds, a.missing]), [["hearts", "number", ["creature"], "Can't be hurt"]]);
});
test("601 and 602 define different keys: one definer per key (703.3)", () => {
  assert.equal(rule602.rule, 602);
  const keys = [...attributes, ...a602].map((a) => a.key);
  assert.equal(new Set(keys).size, keys.length);
});
test("601.4: dormant until the engine can give a player a heart back; picking up a Flower has no effect from this rule", () => {
  const lying = { id: "S3", kind: "structure", name: "Flower", madeBy: "P33", attrs: { size: "1x1" } };
  const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
  const ctx: any = {
    catalog: [lying, flower],
    players: [{ ref: "a", state: "living", hearts: 2, x: 1, y: 0, z: 0, items: {} }],
    creatures: [],
    structures: [{ id: "s1", entry: "S3", x: 1, y: 0, z: 0, w: 1, h: 1 }],
  };
  assert.deepEqual(rule.afterAction!(ctx, { ref: "a" } as any, { kind: "move", to: { x: 1, y: 0, z: 0 } } as any), []);
  assert.deepEqual(rule.afterAction!({ ...ctx, catalog: [] }, { ref: "a" } as any, { kind: "move", to: { x: 1, y: 0, z: 0 } } as any), []);
});
