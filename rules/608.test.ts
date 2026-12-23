import { test } from "node:test";
import assert from "node:assert/strict";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { attributes } from "./608.ts";

const catalog = [
  { id: "C1", kind: "creature", name: "Blob", attrs: { hearts: 3, temper: "hostile" } },
  { id: "C2", kind: "creature", name: "Cat", attrs: { hearts: 3, temper: "neutral" } },
  { id: "S1", kind: "structure", name: "House", madeBy: "W6", attrs: { size: { w: 2, h: 2 }, refuge: true } },
  { id: "S2", kind: "structure", name: "Shed", attrs: { size: { w: 1, h: 1 } } },
];
const blob = { id: 1, entry: "C1", x: 5, y: 5, z: 0, hearts: 3, resting: false };
const ask = (o: any, creature: any, ref: string) => {
  const ctx = makeCtx({ day: 4, catalog, players: [{ ref: "a", x: 0, y: 0 }, { ref: "d", x: 1, y: 0, state: "dead" }, { ref: "g", x: 0, y: 1, state: "ghost" }, { ref: "out", x: 4, y: 4 }], structures: [{ id: 1, entry: "S1", x: 0, y: 0, w: 2, h: 2 }], ...o });
  return rule.biteAllowed!(ctx, creature, ctx.players.find((p) => p.ref === ref)!);
};

test("608: a living player on any of the 4 tiles of a refuge can't be bitten by a hostile creature; a refusal names this rule", () => {
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const r = ask({ players: [{ ref: "a", x, y }] }, blob, "a") as any;
    assert.match(r.error, /608\.1/, `${x},${y}`);
  }
});
test("608: outside the footprint they can be bitten", () => {
  assert.equal(ask({}, blob, "out"), null);
  assert.equal(ask({ players: [{ ref: "a", x: 2, y: 0 }] }, blob, "a"), null);
});
test("608: a structure without refuge protects nobody, and with no structures there is nothing to refuse", () => {
  assert.equal(ask({ structures: [{ id: 2, entry: "S2", x: 0, y: 0, w: 1, h: 1 }] }, blob, "a"), null);
  assert.equal(ask({ structures: [] }, blob, "a"), null);
});
test("608: only hostile creatures are held back, and only for living players (the dead and Ghosts are not bitten anyway, 602.5)", () => {
  assert.equal(ask({}, { ...blob, entry: "C2" }, "a"), null);
  assert.equal(ask({}, blob, "d"), null);
  assert.equal(ask({}, blob, "g"), null);
});
test("608: ctx.mayBite runs this rule's answer", () => {
  const ctx = makeCtx({ day: 4, catalog, modules: [rule], players: [{ ref: "a", x: 0, y: 0 }, { ref: "out", x: 4, y: 4 }], structures: [{ id: 1, entry: "S1", x: 0, y: 0, w: 2, h: 2 }] });
  assert.equal(ctx.mayBite(blob, "a"), false);
  assert.equal(ctx.mayBite(blob, "out"), true);
});
test("608: it defines the refuge attribute, a yes or no for structures", () => {
  assert.deepEqual(attributes.map((a) => [a.key, a.type, a.kinds.join()]), [["refuge", "yesno", "structure"]]);
});

// The House is 4x4 (Buster, 2026-12-02), anchored where it was, at (4,-3): a refuge on every one of its 16 tiles, nothing around it.
const house4 = { id: "S1", kind: "structure", name: "House", madeBy: "W6", attrs: { size: { w: 4, h: 4 }, refuge: true } };
const catalog4 = catalog.map((e) => (e.id === "S1" ? house4 : e));
const at4 = { id: 1, entry: "S1", x: 4, y: -3, z: 0, w: 4, h: 4 };
test("608: a 4x4 House is a refuge on all 16 of its tiles (x 4..7, y -3..0), including the 4 in the middle, and on none of the 20 tiles around it", () => {
  const inside = [];
  for (let x = 4; x <= 7; x++) for (let y = -3; y <= 0; y++) inside.push([x, y]);
  assert.equal(inside.length, 16);
  for (const [x, y] of inside) {
    const r = ask({ catalog: catalog4, players: [{ ref: "a", x, y, z: 0 }], structures: [at4] }, blob, "a") as any;
    assert.match(r?.error ?? "", /608\.1/, `${x},${y}`);
  }
  for (let x = 3; x <= 8; x++) for (let y = -4; y <= 1; y++) {
    if (x >= 4 && x <= 7 && y >= -3 && y <= 0) continue;
    assert.equal(ask({ catalog: catalog4, players: [{ ref: "a", x, y, z: 0 }], structures: [at4] }, blob, "a"), null, `${x},${y}`);
  }
});
// 608.2 (P87): next to Charlie (C14, made by W3), no hostile bite.
const charlieEntry = { id: "C14", kind: "creature", name: "Charlie", madeBy: "W3", attrs: { hearts: 3, temper: "neutral" } };
const catalogC = [...catalog, charlieEntry];
const charlie = (x: number, y: number, z = 0) => ({ id: 7, entry: "C14", x, y, z, hearts: 3, resting: false, items: {} });
test("608.2: a living player next to Charlie, diagonals included, can't be bitten by a hostile creature; the refusal names 608.2", () => {
  for (const [x, y] of [[9, 10], [11, 11], [10, 9], [9, 9]]) {
    const r = ask({ catalog: catalogC, structures: [], creatures: [charlie(10, 10)], players: [{ ref: "a", x, y, z: 0 }] }, blob, "a") as any;
    assert.match(r?.error ?? "", /608\.2/, `${x},${y}`);
  }
});
test("608.2: two steps from Charlie, or on another level, they can be bitten", () => {
  assert.equal(ask({ catalog: catalogC, structures: [], creatures: [charlie(10, 10)], players: [{ ref: "a", x: 12, y: 10, z: 0 }] }, blob, "a"), null);
  assert.equal(ask({ catalog: catalogC, structures: [], creatures: [charlie(10, 10, 1)], players: [{ ref: "a", x: 9, y: 10, z: 0 }] }, blob, "a"), null);
});
test("608.2: only hostile bites and only living players; a neutral creature or a dead player gets no answer", () => {
  const o = { catalog: catalogC, structures: [], creatures: [charlie(10, 10)], players: [{ ref: "a", x: 9, y: 10, z: 0 }, { ref: "d", x: 11, y: 10, z: 0, state: "dead" }] };
  assert.equal(ask(o, { ...blob, entry: "C2" }, "a"), null);
  assert.equal(ask(o, blob, "d"), null);
});
test("608.2 (703.4): with Charlie not in the catalog, or not on the board, it protects nobody", () => {
  assert.equal(ask({ structures: [], creatures: [charlie(10, 10)], players: [{ ref: "a", x: 9, y: 10, z: 0 }] }, blob, "a"), null);
  assert.equal(ask({ catalog: catalogC, structures: [], creatures: [], players: [{ ref: "a", x: 9, y: 10, z: 0 }] }, blob, "a"), null);
});
test("608.2: ctx.mayBite runs it", () => {
  const ctx = makeCtx({ day: 16, catalog: catalogC, modules: [rule], creatures: [charlie(10, 10)], players: [{ ref: "a", x: 9, y: 10 }, { ref: "out", x: 4, y: 4 }] });
  assert.equal(ctx.mayBite(blob, "a"), false);
  assert.equal(ctx.mayBite(blob, "out"), true);
});

// 608.2 (P91): on a Water tile (T3), no hostile bite.
const water = { id: "T3", kind: "tile", name: "Water", madeBy: "W17", attrs: {} };
const catalogW = [...catalog, water];
test("608.2 (P91): a living player standing on a Water tile can't be bitten by a hostile creature; the refusal names 608.2", () => {
  const r = ask({ catalog: catalogW, structures: [], tiles: [{ x: 9, y: 10, z: 0, entry: "T3" }], players: [{ ref: "a", x: 9, y: 10, z: 0 }] }, blob, "a") as any;
  assert.match(r?.error ?? "", /608\.2/);
});
test("608.2 (P91): on a tile that is not Water, or next to Water, they can be bitten", () => {
  assert.equal(ask({ catalog: catalogW, structures: [], tiles: [{ x: 9, y: 10, z: 0, entry: "T1" }, { x: 10, y: 10, z: 0, entry: "T3" }], players: [{ ref: "a", x: 9, y: 10, z: 0 }] }, blob, "a"), null);
  assert.equal(ask({ catalog: catalogW, structures: [], tiles: [{ x: 9, y: 10, z: 0 }], players: [{ ref: "a", x: 9, y: 10, z: 0 }] }, blob, "a"), null);
});
test("608.2 (P91): on Water, a neutral creature or a dead player gets no answer", () => {
  const o = { catalog: catalogW, structures: [], tiles: [{ x: 9, y: 10, z: 0, entry: "T3" }], players: [{ ref: "a", x: 9, y: 10, z: 0 }, { ref: "d", x: 9, y: 10, z: 0, state: "dead" }] };
  assert.equal(ask(o, { ...blob, entry: "C2" }, "a"), null);
  assert.equal(ask(o, blob, "d"), null);
});
test("608.2 (P91): ctx.mayBite runs it", () => {
  const ctx = makeCtx({ day: 17, catalog: catalogW, modules: [rule], tiles: [{ x: 9, y: 10, z: 0, entry: "T3" }, { x: 4, y: 4, z: 0, entry: "T1" }], players: [{ ref: "a", x: 9, y: 10 }, { ref: "out", x: 4, y: 4 }] });
  assert.equal(ctx.mayBite(blob, "a"), false);
  assert.equal(ctx.mayBite(blob, "out"), true);
});

// 608.3 (P101, P108, P114, P121, P127, P135): each night, a living player on a Water tile (T3) gets 25 points.
const wet = (o: any) => rule.night!(makeCtx({ day: 19, catalog: catalogW, structures: [], creatures: [], ...o }), { applied: [] } as any) as any[];
const waterPts = (player: string) => ({ type: "points", player, delta: 25, reason: "standing on a Water tile (608.3)" });
test("608.3 (P135): each night a living player standing on a Water tile gets 25 points, a valid effect", () => {
  const out = wet({ tiles: [{ x: 9, y: 10, z: 0, entry: "T3" }], players: [{ ref: "a", x: 9, y: 10, z: 0 }] });
  assert.deepEqual(out, [waterPts("a")]);
  assert.equal(validateEffect(out[0]), null);
});
test("608.3 (P135): every living player on Water gets 25 points; a player on another tile, next to Water or on a tile with no entry gets none", () => {
  const tiles = [{ x: 0, y: 0, z: 0, entry: "T3" }, { x: 5, y: 5, z: 0, entry: "T3" }, { x: 1, y: 0, z: 0, entry: "T1" }, { x: 2, y: 2, z: 0 }];
  const players = [{ ref: "a", x: 0, y: 0, z: 0 }, { ref: "b", x: 5, y: 5, z: 0 }, { ref: "c", x: 1, y: 0, z: 0 }, { ref: "e", x: 2, y: 2, z: 0 }];
  assert.deepEqual(wet({ tiles, players }), [waterPts("a"), waterPts("b")]);
});
test("608.3 (P101): dead players and Ghosts on Water get nothing", () => {
  const tiles = [{ x: 0, y: 0, z: 0, entry: "T3" }];
  assert.deepEqual(wet({ tiles, players: [{ ref: "d", x: 0, y: 0, z: 0, state: "dead" }, { ref: "g", x: 0, y: 0, z: 0, state: "ghost" }] }), []);
});
test("608.3 (P101): with no Water on the board, nobody gets points", () => {
  assert.deepEqual(wet({ tiles: [{ x: 0, y: 0, z: 0, entry: "T1" }], players: [{ ref: "a", x: 0, y: 0, z: 0 }] }), []);
});

test("608: the creature standing in the House is not the one protected: a hostile creature on a House tile still can't bite a player on another House tile, and one outside can't either", () => {
  for (const c of [{ ...blob, x: 6, y: -1 }, { ...blob, x: 3, y: -1 }]) {
    const r = ask({ catalog: catalog4, players: [{ ref: "a", x: 4, y: -1, z: 0 }], structures: [at4] }, c, "a") as any;
    assert.match(r?.error ?? "", /608\.1/);
  }
});
