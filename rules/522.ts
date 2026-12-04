// Rule 522, Clustering tiles (commission W17). When a move charts a tile, it has a 25% chance to be the same type as a randomly
// chosen charted neighbouring tile (522.1). Rule 504 (and 520 for a Flashlight holder) already picks every new tile at random from
// the tile entries (504.3); this rule charts again, with a neighbour's entry, only the new tiles whose 25% roll lands, and leaves the
// rest to that random pick. A neighbour is one of the 8 tiles next to it on its level, charted before the move, with a tile entry of
// the catalog; a new tile with none is left to 504.3 (522.2).
import { attr, chartedAround, defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The chance a newly charted tile takes a neighbour's type. @rule 522.1 */
const CHANCE = 0.25;

/** The 8 tiles next to a tile. @rule 522.2 */
const NEXT = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

/** How far the Flashlight charts (520.1). @rule 522.2 */
const REACH = 3;

export default defineRule({
  rule: 522,
  /** Each new tile of a move: 25% of the time, the type of a random charted neighbour. @rule 522.1, 522.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const { x, y, z } = action.to;
    const tileIds = new Set((ctx.catalog ?? []).filter((e: any) => e.kind === "tile").map((e: any) => e.id));
    if (!tileIds.size) return [];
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
      for (const [dx, dy] of NEXT) {
        const nx = tx + dx, ny = ty + dy;
        if (!ctx.tiles.has(nx, ny, z)) continue;
        const entry = ctx.tiles.get(nx, ny, z)?.entry;
        if (entry && tileIds.has(entry)) types.push(entry);
      }
      if (!types.length) continue;              // no neighbour with a type: 504.3's random pick stands
      if (ctx.rng() >= CHANCE) continue;        // the other 75%: 504.3's random pick stands
      tiles.push({ x: tx, y: ty, z, entry: types[Math.floor(ctx.rng() * types.length)] });
    }
    return tiles.length ? [effects.chart(tiles)] : [];
  },
});
