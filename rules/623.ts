// Rule 623, The Water Fairy (commission W29). The Water Fairy is the creature W29 makes (623.2). The night she is built she is placed as 701.5 says
// (this rule has no say in her placement), which is her appearance in that Era. After that, on the first night after an Era ends (ctx.eraEnded),
// if she is not on the board, she appears on a random charted tile no piece, creature or structure is on (623.1, 623.2). While she is on the board
// she stays, and rule 611 does not pick her then (611.4). When she is off the board mid-Era, rule 611 may pick her: this rule gives way to it (623.3).
// While she is not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The Water Fairy, the creature W29 makes. @rule 623.2 */
const fairyOf = (ctx: any) => entryMadeBy(ctx.catalog, "W29", "creature");

export default defineRule({
  rule: 623,
  /** On the first night after an Era ends, the Water Fairy appears on a random free charted tile, unless she is already on the board. @rule 623.1, 623.2, 623.3 */
  night(ctx: any) {
    const fairy = fairyOf(ctx);
    if (!fairy || !ctx.eraEnded) return [];
    if ((ctx.creatures ?? []).some((c: any) => c.entry === fairy.id)) return [];   // on the board: she stays (623.2)
    /** A tile no piece, creature or structure is on. @rule 623.2 */
    const free = (t: Pos) =>
      !(ctx.players ?? []).some((p: any) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !(ctx.creatures ?? []).some((c: any) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);
    const tiles = (ctx.tiles.list() as Pos[]).filter(free);
    if (!tiles.length) return [];   // no tile qualifies: none appears (623.2)
    const t = tiles[Math.floor(ctx.rng() * tiles.length)];
    return [effects.appear(fairy.id, { x: t.x, y: t.y, z: t.z })];
  },
});
