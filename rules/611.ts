// Rule 611, Neutral creatures appear (P47). Each night (the end of the day), one neutral creature entry of the catalog, picked at random
// (602.1: a creature with no temper is neutral), appears on a random charted tile that no piece, creature or structure is on (611.1, 611.2).
// It acts after rule 602 (602.6), so it sees the hostile creature that rule placed tonight. With no neutral entry or no free tile, nothing appears.
import { attr, defineRule, effects, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

export default defineRule({
  rule: 611,
  /** @rule 611.1, 611.2 */
  night(ctx) {
    /** A creature entry whose temper is not hostile is neutral. @rule 602.1 */
    const entries = ctx.catalog.filter((e: any) => e.kind === "creature" && attr(e, "temper") !== "hostile");
    if (!entries.length) return [];
    /** A tile no piece, creature or structure is on. @rule 611.2 */
    const free = (t: Pos) =>
      !ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);
    const tiles = (ctx.tiles.list() as Pos[]).filter(free);
    if (!tiles.length) return [];   // no tile qualifies: none appears (611.1)
    const entry = entries[Math.floor(ctx.rng() * entries.length)];
    const t = tiles[Math.floor(ctx.rng() * tiles.length)];
    return [effects.appear(entry.id, { x: t.x, y: t.y, z: t.z })];
  },
});
