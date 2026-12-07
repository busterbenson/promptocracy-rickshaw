// Rule 528, The Meditation Hut (W25). At night, each living player whose piece stands on any tile of a Meditation Hut and who did not
// move that day by their own move (ctx.today.moves and ctx.leftToday hold the day that just ended) gets 5 points (528.1, 528.2).
// The Hut is the structure W25 makes, placed as 701.5 says; while it is not in the catalog or not on the board the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

/** Points for meditating in the Hut. @rule 528.1 */
const POINTS = 5;

/** The Meditation Hut, the structure W25 makes. @rule 528.2 */
const hutOf = (ctx: any) => entryMadeBy(ctx.catalog, "W25", "structure");

export default defineRule({
  rule: 528,
  /** Each living player standing in a Meditation Hut who did not move that day gets 5 points. @rule 528.1, 528.2 */
  night(ctx) {
    const hut = hutOf(ctx);
    if (!hut) return [];
    /** A player whose piece left a tile by their own move that day. @rule 528.2 */
    const moved = (ref: string) =>
      (ctx.today?.moves ?? []).some((m: any) => m.player === ref) || (ctx.leftToday ?? []).some((t: any) => t.player === ref);
    return ctx.players
      .filter((p) => p.state === "living" && structureAt(ctx, p.x, p.y, p.z)?.entry === hut.id && !moved(p.ref))
      .map((p) => effects.points(p.ref, POINTS, "meditating in the Meditation Hut"));
  },
});
