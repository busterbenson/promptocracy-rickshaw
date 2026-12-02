// The House (S1) is 4x4 and size class large (Buster, 2026-12-02: "change the house to take up 4x4 tiles instead of 2x2 so that they have the space they need").
// Its catalog entry and the board it stands on: the structure keeps its anchor (4,-3, "3S 5E") and covers x 4..7, y -3..0. The other structures, the pieces and the creatures
// follow the live board's layout as read on 2026-12-02 (day 9), with invented player names; the platform's resize-structure script grows the row and charts the tiles that were not charted.
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadGame } from "promptocracy/engine/testing";
import rule608 from "./608.ts";
import rule610 from "./610.ts";
import { makeCtx } from "promptocracy/engine/testing";

const { catalog } = await loadGame(import.meta.url);
const house: any = catalog.find((e: any) => e.id === "S1");

test("S1 is the House: a structure with a 4x4 footprint, a refuge, made by W6", () => {
  assert.equal(house.name, "House");
  assert.equal(house.kind, "structure");
  assert.deepEqual(house.attrs.size, { w: 4, h: 4 });
  assert.equal(house.attrs.refuge, true);
  assert.equal(house.madeBy, "W6");
});
test("S1's size class is large: the class that goes with 4x4 (tiny, small and medium 1x1, big 2x2, large 4x4, huge 6x6)", () => {
  assert.equal(house.art.scale, "large");
  assert.ok(house.art.default && house.art.saved.some((s: any) => s.key === house.art.default), "the drawing is still the default one");
});
test("no structure's size class contradicts its footprint (a 2x2 is big or unclassed, a 4x4 large, a 1x1 tiny, small, medium or unclassed)", () => {
  const ok: Record<string, string[]> = { "1": ["tiny", "small", "medium"], "2": ["big"], "3": ["big"], "4": ["large"], "5": ["large"], "6": ["huge"] };
  for (const e of catalog.filter((x: any) => x.kind === "structure" && x.art?.scale)) {
    const m = typeof e.attrs.size === "string" ? /^(\d+)\s*[x×]\s*(\d+)$/i.exec(e.attrs.size.trim()) : null;
    const w = m ? Number(m[1]) : e.attrs.size.w, h = m ? Number(m[2]) : e.attrs.size.h, side = Math.min(w, h);
    assert.ok((ok[String(Math.min(side, 6))] ?? []).includes(e.art.scale), `${e.id} ${e.name}: ${w}x${h} is ${e.art.scale}`);
  }
});

// the live structures on 2026-12-02: the House (1) at 4,-3 and the Flower (4) at 1,-7
const cover = (s: any) => { const out: string[] = []; for (let dx = 0; dx < s.w; dx++) for (let dy = 0; dy < s.h; dy++) out.push(`${s.x + dx},${s.y + dy}`); return out; };
const structures = [{ id: 1, entry: "S1", x: 4, y: -3, z: 0, w: 4, h: 4 }, { id: 4, entry: "S3", x: 1, y: -7, z: 0, w: 1, h: 1 }];
test("the board is still a playable shape: the 4x4 House at 4,-3 covers 16 distinct tiles x 4..7, y -3..0 and no other structure is on one of them", () => {
  const tiles = cover(structures[0]);
  assert.equal(new Set(tiles).size, 16);
  assert.ok(tiles.includes("4,-3") && tiles.includes("7,0") && !tiles.includes("8,0"));
  for (const o of structures.slice(1)) for (const t of cover(o)) assert.ok(!tiles.includes(t), `${o.entry} at ${t}`);
});
test("who is inside it on a board laid out like the live one: the players at 4,-1 and 4,-3 stand on House tiles, the ones at 7,-5, 2,-1 and 2,-5 and the creature at 1,0 do not", () => {
  const house4 = new Set(cover(structures[0]));
  const at = (x: number, y: number) => house4.has(`${x},${y}`);
  assert.deepEqual([["Ada", 4, -1], ["Bo", 4, -3], ["Cy", 7, -5], ["Dee", 2, -1], ["Eli", 2, -5], ["Blob", 1, 0]].filter(([, x, y]) => at(x as number, y as number)).map(([n]) => n), ["Ada", "Bo"]);
});
test("608 and 610 read the footprint from the structure, not from the catalog's old size: the same board, the rows as the script leaves them", () => {
  const players = [{ ref: "ada", x: 4, y: -1 }, { ref: "dee", x: 3, y: -1 }];
  const ctx = makeCtx({ day: 9, catalog, modules: [rule608, rule610], structures, players: players.map((p) => ({ ...p, state: "living", hearts: 2, z: 0 })) });
  const blob = { id: 1, entry: "C1", x: 5, y: -1, z: 0, hearts: 3, resting: false };
  assert.equal(ctx.mayBite(blob, "ada"), false, "inside: a refuge");
  assert.equal(ctx.mayBite(blob, "dee"), true, "one step outside: not");
  const heals = (rule610.night!(ctx, { applied: [] }) as any[]).map((e) => e.player);
  assert.deepEqual(heals, ["dee"]);
});
test("until the placed row is grown the rules still read the ROW, not the catalog: with the row still 2x2 under the 4x4 catalog entry, the refuge and the healing are the 2x2's (so the order of the go-live steps changes how much House is a refuge, not whether the rules work)", () => {
  const old = [{ id: 1, entry: "S1", x: 4, y: -3, z: 0, w: 2, h: 2 }];
  const players = [{ ref: "ada", x: 4, y: -1 }, { ref: "bo", x: 5, y: -3 }, { ref: "cy", x: 6, y: -3 }].map((p) => ({ ...p, state: "living", hearts: 2, z: 0 }));
  const ctx = makeCtx({ day: 9, catalog, modules: [rule608, rule610], structures: old, players });
  const blob = { id: 1, entry: "C1", x: 9, y: -9, z: 0, hearts: 3, resting: false };
  assert.equal(ctx.mayBite(blob, "bo"), false, "5,-3 is on the 2x2");
  assert.equal(ctx.mayBite(blob, "ada"), true, "4,-1 is not (yet)");
  assert.deepEqual((rule610.night!(ctx, { applied: [] }) as any[]).map((e) => e.player).sort(), ["ada", "cy"]);
});
