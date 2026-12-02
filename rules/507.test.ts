import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx } from "promptocracy/engine/testing";
import rule, { attributes } from "./507.ts";

const stinky = { id: "T2", kind: "tile", name: "Stinky Square", madeBy: "W5", attrs: { stinky: true } };
const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const tiles = [
  { x: 0, y: 0, z: 0, entry: "T1" },
  { x: 1, y: 0, z: 0, entry: "T2" },
  { x: 0, y: 1, z: 0, entry: "T1" },
  { x: 1, y: 1, z: 0 },
];
const players = [{ ref: "a", x: 0, y: 0 }, { ref: "b", x: 2, y: 0 }];
const ask = (to: any, o: any = {}) =>
  rule.actionAllowed!(makeCtx({ players, tiles, catalog: [grass, stinky], ...o }), { ref: "a" }, { kind: "move", to });

test("507: a stinky tile a piece left today can't be moved onto, and the refusal names this rule", () => {
  const r = ask({ x: 1, y: 0, z: 0 }, { leftToday: [{ x: 1, y: 0, z: 0, player: "b" }] }) as any;
  assert.match(r.error, /507\.1/);
});
test("507: the player who left it can't move back onto it either", () => {
  const r = ask({ x: 1, y: 0, z: 0 }, { leftToday: [{ x: 1, y: 0, z: 0, player: "a" }] }) as any;
  assert.match(r.error, /507\.1/);
});
test("507: a stinky tile nobody left today is open (the next day the list is empty again)", () => {
  assert.equal(ask({ x: 1, y: 0, z: 0 }, { leftToday: [] }), null);
  assert.equal(ask({ x: 1, y: 0, z: 0 }, { leftToday: [{ x: 0, y: 1, z: 0, player: "b" }] }), null);
});
test("507: a tile that isn't stinky is open even after a piece left it", () => {
  assert.equal(ask({ x: 0, y: 1, z: 0 }, { leftToday: [{ x: 0, y: 1, z: 0, player: "b" }] }), null);
  assert.equal(ask({ x: 1, y: 1, z: 0 }, { leftToday: [{ x: 1, y: 1, z: 0, player: "b" }] }), null);
});
test("507: with no stinky entry in the catalog (or one without the attribute) the rule does nothing", () => {
  const left = { leftToday: [{ x: 1, y: 0, z: 0, player: "b" }] };
  assert.equal(ask({ x: 1, y: 0, z: 0 }, { ...left, catalog: [grass] }), null);
  assert.equal(ask({ x: 1, y: 0, z: 0 }, { ...left, catalog: [grass, { ...stinky, attrs: {} }] }), null);
});
test("507: other actions and a move with no destination pass", () => {
  const ctx = makeCtx({ players, tiles, catalog: [grass, stinky], leftToday: [{ x: 1, y: 0, z: 0, player: "b" }] });
  assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "propose" }), null);
  assert.equal(rule.actionAllowed!(ctx, { ref: "a" }, { kind: "move" }), null);
});
test("507: it defines the stinky attribute, a yes or no for tiles", () => {
  assert.deepEqual(attributes.map((a) => [a.key, a.type, a.kinds.join()]), [["stinky", "yesno", "tile"]]);
});

test("507: the game's own Stinky Square (W5) is stinky in catalog.json, so the rule acts on the board", async () => {
  // The day-5 build left T2's attrs empty, and a missing stinky reads No, so the rule never fired until 12-02.
  const { readFileSync } = await import("node:fs");
  const raw = JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url), "utf8"));
  const entries = Array.isArray(raw) ? raw : raw.entries;
  const made = entries.filter((e: any) => e.kind === "tile" && e.madeBy === "W5");
  assert.ok(made.length > 0, "W5 made a tile");
  for (const e of made) assert.equal(e.attrs?.stinky, true, `${e.id} ${e.name} is stinky`);
});
