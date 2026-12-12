// Rule 401, Points: a player whose proposal passes and is applied gets 20 points when it is applied (401.1).
// Once a day, each living player next to Charlie (C14, made by commission W3) gets 10 points (401.2): the night does it once.
// Each night, every living player gets 3 points for staying alive (401.3).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };
/** Next to: 1 step away, diagonals included, on the same level (602.2). @rule 401.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/** 10 points for each living player next to Charlie. @rule 401.2 */
const charliePoints = (ctx: any): any[] => {
  const charlie = entryMadeBy(ctx.catalog, "W3", "creature");
  if (!charlie) return [];
  const charlies = ctx.creatures.filter(
    /** @rule 401.2 */
    (c: any) => c.entry === charlie.id,
  );
  if (!charlies.length) return [];
  return ctx.players
    .filter(
      /** @rule 401.2 */
      (p: any) => p.state === "living" && charlies.some(
        /** @rule 401.2 */
        (c: any) => nextTo(p, c),
      ),
    )
    .map(
      /** @rule 401.2 */
      (p: any) => effects.points(p.ref, 10, "next to Charlie"),
    );
};

/** 3 points for every living player, each night. @rule 401.3 */
const alivePoints = (ctx: any): any[] =>
  ctx.players
    .filter(
      /** @rule 401.3 */
      (p: any) => p.state === "living",
    )
    .map(
      /** @rule 401.3 */
      (p: any) => effects.points(p.ref, 3, "staying alive"),
    );

export default defineRule({
  rule: 401,
  /** @rule 401.1 */
  onEnacted(_ctx, proposal: any) {
    return [effects.points(proposal.player, 20, `P${proposal.number} was applied`)];
  },
  /** @rule 401.2 */
  night(ctx) {
    return [...charliePoints(ctx), ...alivePoints(ctx)];
  },
});
