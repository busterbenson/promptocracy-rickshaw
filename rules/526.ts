// Rule 526, Climbing hills (commission W23). A piece can move onto a hilly tile only if its height is at most 1 above or below the height of the tile it
// moves from (526.1). A tile's height is its number of hills (523.3): the count the game records, else 1 for a Grassy Hill tile and 0 for any other. A player's own
// move is refused by actionAllowed; a creature's step at night is refused by stepAllowed, which the night's board asks for every step, and which a creature rule asks
// first through ctx.mayStep to choose another tile. While the Grassy Hill (W23) is not in the catalog, the rule does nothing (703.4).
import { defineRule, entryMadeBy, refuse } from "promptocracy/engine";

type Pos = { x: number; y: number; z?: number };

/** How many hills a tile has: the recorded count, else 1 for a Grassy Hill tile and 0 for any other. @rule 526.2, 523.3 */
const height = (ctx: any, hillId: string, p: Pos): number => {
  const t = ctx.tiles.get(p.x, p.y, p.z ?? 0);
  return Number.isInteger(t?.hills) ? t.hills : t?.entry === hillId ? 1 : 0;
};

/** Whether a piece standing on `from` may move onto `to`: a tile that is not hilly is not this rule's to refuse. @rule 526.1, 526.2 */
const tooSteep = (ctx: any, from: Pos, to: Pos): boolean => {
  const hill = entryMadeBy(ctx.catalog, "W23", "tile");
  if (!hill) return false;
  const up = height(ctx, hill.id, to);
  return up >= 1 && Math.abs(up - height(ctx, hill.id, from)) > 1;
};

export default defineRule({
  rule: 526,
  /** A move onto a hilly tile more than 1 above or below the tile it moves from is refused. @rule 526.1, 526.2 */
  actionAllowed(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return null;
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor?.ref);
    if (!me) return null;
    return tooSteep(ctx, me, action.to) ? refuse("That hill is more than 1 higher or lower than the tile you stand on (526.1).", 409) : null;
  },
  /** A creature's step onto a hilly tile more than 1 above or below the tile it steps from is refused. @rule 526.1, 526.2, 526.3 */
  stepAllowed(ctx: any, creature: any, to: any) {
    return tooSteep(ctx, creature, to) ? refuse("That hill is more than 1 higher or lower than the tile it steps from (526.1).", 409) : null;
  },
});
