// Rule 526, Climbing hills (commission W23). A piece can move onto a hilly tile only if its height is at most 1 above or below the
// height of the tile it moves from (526.1). A tile's height is its number of hills; the game keeps no count of hills, so a Grassy
// Hill tile counts as 1 hill high and any other tile as 0 (523.3, 526.2). Until the game records taller hills no move is ever
// more than 1 apart, so this check refuses nothing yet. A creature's step at night has no hook a rule can refuse, and for the same
// reason none needs refusing. While the Grassy Hill (W23) is not in the catalog, the rule does nothing (703.4).
import { defineRule, entryMadeBy, refuse } from "promptocracy/engine";

/** How many hills a tile has, as far as the game records it: 1 for a Grassy Hill, 0 otherwise. @rule 526.2, 523.3 */
const height = (ctx: any, hillId: string, x: number, y: number, z: number): number =>
  ctx.tiles.get(x, y, z)?.entry === hillId ? 1 : 0;

export default defineRule({
  rule: 526,
  /** A move onto a hilly tile more than 1 above or below the tile it moves from is refused. @rule 526.1, 526.2 */
  actionAllowed(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return null;
    const hill = entryMadeBy(ctx.catalog, "W23", "tile");
    if (!hill) return null;
    const to = action.to;
    if (ctx.tiles.get(to.x, to.y, to.z)?.entry !== hill.id) return null;   // not a hilly tile
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor?.ref);
    if (!me) return null;
    const diff = Math.abs(height(ctx, hill.id, to.x, to.y, to.z) - height(ctx, hill.id, me.x, me.y, me.z));
    return diff > 1 ? refuse("That hill is more than 1 higher or lower than the tile you stand on (526.1).", 409) : null;
  },
});
