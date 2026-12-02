import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule from "./520.ts";

const flashlight = { id: "I10", kind: "item", name: "Flashlight", madeBy: "W16", attrs: {} };
const grass = { id: "T1", kind: "tile", name: "Grass", madeBy: "W1", attrs: {} };
const blob = { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3 } };
const catalog = [blob, grass, flashlight];

const holder = (items: any = { I10: 1 }) => ({ ref: "a", x: 9, y: 10, z: 0, state: "living", hearts: 3, items });
const ctxOf = (o: any) => makeCtx({ day: 8, catalog, players: [holder()], ...o });
const move = (to: any = { x: 10, y: 10, z: 0 }) => ({ kind: "move", to }) as any;
const lit = (o: any = {}, to?: any) => rule.afterAction!(ctxOf(o), { ref: "a" } as any, move(to)) as any[];

/** The tiles of the 7x7 square without its corners that are outside the 5x5 square without its corners, around (10, 10). */
const ring = () => {
  const out: string[] = [];
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (Math.abs(dx) === 3 && Math.abs(dy) === 3) continue;
    const inBase = Math.abs(dx) <= 2 && Math.abs(dy) <= 2 && !(Math.abs(dx) === 2 && Math.abs(dy) === 2);
    if (!inBase) out.push(`${10 + dx},${10 + dy}`);
  }
  return out.sort();
};

test("520.1: a holder's move charts the rest of the 7x7 square, without its 4 corners", () => {
  const fx = lit();
  assert.equal(fx.length, 1);
  assert.equal(validateEffect(fx[0]), null);
  assert.equal(fx[0].type, "chart");
  assert.deepEqual(fx[0].tiles.map((t: any) => `${t.x},${t.y}`).sort(), ring());
  assert.equal(fx[0].tiles.length, 24);
  for (const [x, y] of [[7, 7], [13, 7], [7, 13], [13, 13]]) assert.ok(!fx[0].tiles.some((t: any) => t.x === x && t.y === y), `corner ${x},${y}`);
});

test("520.2: each new tile is a tile entry of the catalog (504.3), and blank when there is none", () => {
  const fx = lit();
  assert.ok(fx[0].tiles.every((t: any) => t.entry === "T1" && t.z === 0));
  const blank = lit({ catalog: [blob, flashlight] });
  assert.equal(blank[0].tiles.length, 24);
  assert.ok(blank[0].tiles.every((t: any) => !("entry" in t)));
  assert.equal(validateEffect(blank[0]), null);
});

test("520.2: tiles already charted are left alone", () => {
  const tiles = [{ x: 13, y: 10, z: 0 }, { x: 10, y: 13, z: 0 }];
  const fx = lit({ tiles });
  assert.equal(fx[0].tiles.length, 22);
  assert.ok(!fx[0].tiles.some((t: any) => (t.x === 13 && t.y === 10) || (t.x === 10 && t.y === 13)));
});

test("520.2: the exact effect for a small case: one tile left to chart", () => {
  const all = ring().map((k) => k.split(",").map(Number)).filter(([x, y]) => !(x === 13 && y === 10)).map(([x, y]) => ({ x, y, z: 0 }));
  assert.deepEqual(lit({ tiles: all }), [{ type: "chart", tiles: [{ x: 13, y: 10, z: 0, entry: "T1" }] }]);
  const none = ring().map((k) => k.split(",").map(Number)).map(([x, y]) => ({ x, y, z: 0 }));
  assert.deepEqual(lit({ tiles: none }), []);
});

test("520.2: the Flashlight is found by its commission, whatever its id", () => {
  const other = { ...flashlight, id: "I99" };
  const fx = lit({ catalog: [blob, grass, other], players: [holder({ I99: 1 })] });
  assert.equal(fx[0].tiles.length, 24);
  assert.deepEqual(lit({ catalog: [blob, grass, other], players: [holder({ I10: 1 })] }), []);
});

test("520: nothing for a player who doesn't hold it, another action, or a Flashlight whose attribute is No", () => {
  assert.deepEqual(lit({ players: [holder({})] }), []);
  assert.deepEqual(rule.afterAction!(ctxOf({}), { ref: "a" } as any, { kind: "propose" } as any), []);
  assert.deepEqual(lit({ catalog: [blob, grass, { ...flashlight, attrs: { flashlight: false } }] }), []);
});

test("520: while the Flashlight (W16) is not in the catalog the rule does nothing (703.4)", () => {
  assert.deepEqual(lit({ catalog: [blob, grass] }), []);
});
