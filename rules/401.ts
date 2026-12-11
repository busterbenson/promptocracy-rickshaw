// Rule 401, Points: a player whose proposal passes and is applied gets 20 points when it is applied (401.1).
// Once a day, each living player next to Charlie (C14, made by commission W3) gets 5 points (401.2): the night does it once.
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };
/** Next to: 1 step away, diagonals included, on the same level (602.2). @rule 401.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

export default defineRule({
  rule: 401,
  /** @rule 401.1 */
  onEnacted(_ctx, proposal: any) {
    return [effects.points(proposal.player, 20, `P${proposal.number} was applied`)];
  },
  /** @rule 401.2 */
  night(ctx) {
    const charlie = entryMadeBy(ctx.catalog, "W3", "creature");
    if (!charlie) return [];
    const charlies = ctx.creatures.filter((c) => c.entry === charlie.id);
    if (!charlies.length) return [];
    return ctx.players
      .filter((p) => p.state === "living" && charlies.some((c) => nextTo(p, c)))
      .map((p) => effects.points(p.ref, 5, "next to Charlie"));
  },
});
