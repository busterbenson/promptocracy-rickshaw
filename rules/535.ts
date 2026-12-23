// Rule 535, Charting new tiles (P84). Once a day, a living player whose own move charts at least one tile that was uncharted before the move
// (504.1) gets 40 points (535.1, as amended by P115, P122, P129 and P137). The points come right after the move: the tiles that count are the shape 504.1 charts around where the piece
// lands, and the wider square of a Flashlight (W16) its holder carries (520.1), each one that ctx.tiles (the board before the move) lacks (535.2).
// The game records no points given during the day, so "once a day" is the player's first own move of the day: a move after another of their own
// moves today (ctx.today.moves) gives nothing (535.2).
import { attr, chartedAround, defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The points a charting move gives. @rule 535.1 */
const POINTS = 40;

/** How far the Flashlight charts (520.1). @rule 535.2 */
const FLASHLIGHT_REACH = 3;

/** Whether this move charts at least one tile that was uncharted before it. @rule 535.1, 535.2 */
function chartsNew(ctx: any, me: any, to: { x: number; y: number; z: number }): boolean {
  const { x, y, z } = to;
  for (const [tx, ty] of chartedAround(x, y, ctx.settings["board.chart_radius"])) {
    if (!ctx.tiles.has(tx, ty, z)) return true;
  }
  const flashlight = entryMadeBy(ctx.catalog, "W16", "item");
  if (!flashlight || attr(flashlight, "flashlight") === false || (me.items?.[flashlight.id] ?? 0) < 1) return false;
  for (let dy = -FLASHLIGHT_REACH; dy <= FLASHLIGHT_REACH; dy++) {
    for (let dx = -FLASHLIGHT_REACH; dx <= FLASHLIGHT_REACH; dx++) {
      if (Math.abs(dx) === FLASHLIGHT_REACH && Math.abs(dy) === FLASHLIGHT_REACH) continue;   // the 4 corners (520.1)
      if (!ctx.tiles.has(x + dx, y + dy, z)) return true;
    }
  }
  return false;
}

export default defineRule({
  rule: 535,
  /** A living player's first own move of the day that charts a new tile gives them 40 points. @rule 535.1, 535.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    if ((ctx.today?.moves ?? []).some((m: any) => m.player === me.ref)) return [];
    if (!chartsNew(ctx, me, action.to)) return [];
    return [effects.points(me.ref, POINTS, "charted new tiles")];
  },
});
