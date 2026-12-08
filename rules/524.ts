// Rule 524, Hills on new grass (commission W23). When a move charts a Grass tile next to a charted hill, the new tile comes with hills: a 50% chance
// of hills stacked 1 higher than its highest charted hilly neighbour and a 50% chance of the same number as that neighbour (524.1). The game records how many
// hills a tile has (the chart effect's `hills`, read back as ctx.tiles.get(x, y, z).hills), so the count is real: a tile with no recorded count (charted before
// the count existed) is 1 hill high when it is a Grassy Hill tile and 0 otherwise (523.3). Rule 504.3 and rule 522 have already picked each new tile, but this rule
// can't see their pick, so it picks every new tile with a hilly neighbour again the same way (522.1's 25% chance of a neighbour's type, otherwise at random from the
// tile entries) and charts a Grass pick as a Grassy Hill with its hills (524.2, 524.3). Only Grass gets hills this way: a Stinky Square, Water or any other pick stays as
// it is (523.1, 527.1). While the Grassy Hill (W23) is not in the catalog, the rule does nothing (703.4).
import { attr, chartedAround, defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The chance a newly charted tile takes a neighbour's type, as rule 522 picks it. @rule 524.3, 522.1 */
const CHANCE = 0.25;

/** The 8 tiles next to a tile on its level. @rule 524.2 */
const NEXT = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

/** How far the Flashlight charts (520.1). @rule 524.3 */
const REACH = 3;

/** The most hills the game records for a tile. @rule 524.2 */
const MAX_HILLS = 20;

/** How many hills a tile has: the recorded count, else 1 for a Grassy Hill tile and 0 for any other. @rule 523.3, 526.2 */
const heightOf = (tile: any, hillId: string): number => (Number.isInteger(tile?.hills) ? tile.hills : tile?.entry === hillId ? 1 : 0);

/** Whether a tile entry is a colored Grass: a tile entry W28 makes, named "<color> Grass" (rule 532.2, repeated here: rules can't import each other). @rule 524.3 */
const isColoredGrass = (e: any): boolean => !!e && e.madeBy === "W28" && e.kind === "tile" && /\S\s+grass$/i.test(String(e.name ?? "").trim());

/** One tile entry id for a roll in [0, 1): every tile entry has one slot of the pick, except that all the colored Grass entries together have ONE slot (so the odds are as they were
 *  before there were many), and when that slot comes up one of them is picked, equally. One roll does both: the part of it inside the slot picks the colored Grass. @rule 524.3 */
function pickTile(kinds: any[], roll: number): string {
  const slots: any[] = [];
  let colored: any[] | null = null;
  for (const e of kinds) {
    if (!isColoredGrass(e)) slots.push(e);
    else if (colored) colored.push(e);
    else { colored = [e]; slots.push(colored); }
  }
  const at = roll * slots.length;
  const i = Math.min(slots.length - 1, Math.floor(at));
  const slot = slots[i];
  return Array.isArray(slot) ? slot[Math.min(slot.length - 1, Math.floor((at - i) * slot.length))].id : slot.id;
}

export default defineRule({
  rule: 524,
  /** Each new tile of a move with a charted hilly neighbour: picked again, and a Grass pick comes with hills. @rule 524.1, 524.2, 524.3, 523.1, 523.3, 527.1 */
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
      let highest = 0;   // the most hills any charted neighbour has (524.1)
      for (const [dx, dy] of NEXT) {
        const nx = tx + dx, ny = ty + dy;
        if (!ctx.tiles.has(nx, ny, z)) continue;
        const neighbour = ctx.tiles.get(nx, ny, z);
        highest = Math.max(highest, heightOf(neighbour, hill.id));
        const entry = neighbour?.entry;
        if (!entry || !tileIds.has(entry)) continue;
        types.push(entry);
      }
      if (highest < 1) continue;                // no charted hilly neighbour: 504.3 and 522 stand
      // The pick again, the way 522.1 and 504.3 make it.
      const pick = ctx.rng() < CHANCE
        ? types[Math.floor(ctx.rng() * types.length)]
        : pickTile(kinds, ctx.rng());
      // Grass comes with hills (524.1): 1 higher than the highest hilly neighbour or the same as it, half the time each; every other tile stays what it is (527.1).
      if (grass && pick === grass.id) tiles.push({ x: tx, y: ty, z, entry: hill.id, hills: Math.min(MAX_HILLS, highest + (ctx.rng() < 0.5 ? 1 : 0)) });
      else tiles.push({ x: tx, y: ty, z, entry: pick });
    }
    return tiles.length ? [effects.chart(tiles)] : [];
  },
});
