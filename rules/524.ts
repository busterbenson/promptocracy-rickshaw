// Rule 524, Hills on new grass (commission W23). When a move charts a Grass tile next to a charted Grassy Hill, the new tile
// comes with hills (524.1). The game records one tile entry per tile and no count of hills, so every Grassy Hill tile counts as
// 1 hill high (523.3), and either way the 50% roll lands, the new Grass tile is charted as a Grassy Hill (524.2). Rule 504.3 and
// rule 522 have already picked each new tile, but this rule can't see their pick, so it picks every new tile with a hilly
// neighbour again the same way (522.1's 25% chance of a neighbour's type, otherwise at random from the tile entries) and turns a
// Grass pick into a Grassy Hill (524.3). Only Grass gets hills this way: a Stinky Square, Water or any other pick stays as it is
// (523.1, 527.1). While the Grassy Hill (W23) is not in the catalog, the rule does nothing (703.4).
import { attr, chartedAround, defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The chance a newly charted tile takes a neighbour's type, as rule 522 picks it. @rule 524.3, 522.1 */
const CHANCE = 0.25;

/** The 8 tiles next to a tile on its level. @rule 524.2 */
const NEXT = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

/** How far the Flashlight charts (520.1). @rule 524.3 */
const REACH = 3;

export default defineRule({
  rule: 524,
  /** Each new tile of a move with a charted hilly neighbour: picked again, and a Grass pick comes with hills. @rule 524.1, 524.2, 524.3, 523.1, 527.1 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const hill = entryMadeBy(ctx.catalog, "W23", "tile");
    if (!hill) return [];
    const kinds: any[] = (ctx.catalog ?? []).filter((e: any) => e.kind === "tile");
    const tileIds = new Set(kinds.map((e: any) => e.id));
    const grass = kinds.find((e: any) => e.id === "T1");
    const { x, y, z } = action.to;
    // The tiles this move charts: 504.1's shape, and the Flashlight's square for its holder (520).
    const keys = new Set(chartedAround(x, y, ctx.settings["board.chart_radius"]).map(([tx, ty]: number[]) => `${tx},${ty}`));
    const flashlight = entryMadeBy(ctx.catalog, "W16", "item");
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor?.ref);
    if (flashlight && attr(flashlight, "flashlight") !== false && me && (me.items?.[flashlight.id] ?? 0) >= 1) {
      for (let dy = -REACH; dy <= REACH; dy++) {
        for (let dx = -REACH; dx <= REACH; dx++) {
          if (Math.abs(dx) === REACH && Math.abs(dy) === REACH) continue;
          keys.add(`${x + dx},${y + dy}`);
        }
      }
    }
    const tiles: any[] = [];
    for (const key of keys) {
      const [tx, ty] = key.split(",").map(Number);
      if (ctx.tiles.has(tx, ty, z)) continue;   // already charted: not charted by this move
      const types: string[] = [];
      let hilly = false;
      for (const [dx, dy] of NEXT) {
        const nx = tx + dx, ny = ty + dy;
        if (!ctx.tiles.has(nx, ny, z)) continue;
        const entry = ctx.tiles.get(nx, ny, z)?.entry;
        if (!entry || !tileIds.has(entry)) continue;
        types.push(entry);
        if (entry === hill.id) hilly = true;
      }
      if (!hilly) continue;                     // no charted hilly neighbour: 504.3 and 522 stand
      // The pick again, the way 522.1 and 504.3 make it.
      const pick = ctx.rng() < CHANCE
        ? types[Math.floor(ctx.rng() * types.length)]
        : kinds[Math.floor(ctx.rng() * kinds.length)].id;
      // Grass comes with hills (524.1); every other tile stays what it is (527.1).
      const entry = grass && pick === grass.id ? hill.id : pick;
      tiles.push({ x: tx, y: ty, z, entry });
    }
    return tiles.length ? [effects.chart(tiles)] : [];
  },
});
