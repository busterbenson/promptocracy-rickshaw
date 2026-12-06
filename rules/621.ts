// Rule 621, Petting Charlie (commission W21). Once a day, a living player who started their turn within 5 steps of Charlie (C14, the creature W3 made)
// and moves next to him (602.2) pets him and gets 1 Charlie's Snowy Fur (the item W21 made) (621.1). The fur is given right after that move (621.2).
// Where the player started is where their piece stood before their own move that day: the move's own origin when the engine hands it, else the first
// tile they left today (ctx.today.moves, ctx.leftToday), else where the piece stood if it is not yet on the tile it moved to. Charlie moves only at night
// (611.5), so where he stands now is where he stood when the turn began (621.2). "Once a day" is read from ctx.today.pickups (621.2).
// While Charlie or the fur is missing from the catalog, or Charlie is not on the board, the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** How far from Charlie a player may start their turn. @rule 621.1 */
const REACH = 5;

/** Steps between two tiles on one level, diagonals included (602.2); another level is never within reach. @rule 621.2 */
const steps = (a: Pos, b: Pos) => (a.z !== b.z ? Infinity : Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)));

/** A tile, when the value is one. @rule 621.2 */
const tileOf = (t: any): Pos | null =>
  t && typeof t.x === "number" && typeof t.y === "number" ? { x: t.x, y: t.y, z: typeof t.z === "number" ? t.z : 0 } : null;

/** Where the player stood before their own move today. @rule 621.2 */
const startOf = (ctx: any, me: any, action: any): Pos | null => {
  const own = tileOf(action.from);
  if (own) return own;
  const moved = (ctx.today?.moves ?? []).find((m: any) => m.player === me.ref);
  if (moved && tileOf(moved.from)) return tileOf(moved.from);
  const left = (ctx.leftToday ?? []).find((t: any) => t.player === me.ref);
  if (left) return tileOf(left);
  const here = tileOf(me);
  const to = tileOf(action.to);
  if (here && to && steps(here, to) !== 0) return here;
  return null;
};

export default defineRule({
  rule: 621,
  /** A living player whose move ends next to Charlie, having started within 5 steps of him, pets him and gets 1 Charlie's Snowy Fur, once a day. @rule 621.1, 621.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const charlie = entryMadeBy(ctx.catalog, "W3", "creature");
    const fur = entryMadeBy(ctx.catalog, "W21", "item");
    if (!charlie || !fur) return [];
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    if ((ctx.today?.pickups ?? []).some((k: any) => k.player === me.ref && k.entry === fur.id)) return [];
    const to = tileOf(action.to);
    const start = startOf(ctx, me, action);
    if (!to || !start) return [];
    const petted = (ctx.creatures ?? []).some(
      (c: any) => c.entry === charlie.id && steps(to, c) === 1 && steps(start, c) <= REACH,
    );
    return petted ? [effects.grant(me.ref, fur.id, 1)] : [];
  },
});
