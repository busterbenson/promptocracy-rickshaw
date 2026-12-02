// Rule 613, Mole Holes (W14). A player who moves onto a Mole Hole is moved to the other one (613.1). The engine moves a piece only at night,
// so the move is made when this rule acts: each player, living or Ghost, who moved today (ctx.today.moves, or ctx.leftToday) and stands on a Mole Hole
// then is moved onto the other Mole Hole, in player order, unless a piece or creature stands there or the board has other than two Mole Holes
// (613.2). A player moved there did not move onto it by their own move, so they are not moved back the next night unless they move again.
// A Ghost is a player and is moved too (the move effect moves a Ghost's piece, W14 D2); a dead player, whose piece only lies where it fell, is not. While the Mole Hole is not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** A Mole Hole, the structure W14 makes. @rule 613.1 */
const holeOf = (ctx: any) => entryMadeBy(ctx.catalog, "W14", "structure");

export default defineRule({
  rule: 613,
  /** A player, living or Ghost, who moved today and stands on a Mole Hole is moved onto the other one. @rule 613.1, 613.2 */
  night(ctx) {
    const hole = holeOf(ctx);
    if (!hole) return [];
    const holes = (ctx.structures ?? []).filter((s: any) => s.entry === hole.id);
    if (holes.length !== 2) return [];   // more or fewer than two Mole Holes: nobody is moved (613.2)
    const pieces = ctx.players.map((p) => ({ ref: p.ref, state: p.state, x: p.x, y: p.y, z: p.z }));
    /** A player moved today by their own move. @rule 613.2 */
    const movedToday = (ref: string) =>
      (ctx.today?.moves ?? []).some((m: any) => m.player === ref) || (ctx.leftToday ?? []).some((t: any) => t.player === ref);
    /** Whether a tile is that Mole Hole's tile. @rule 613.1 */
    const on = (s: any, t: Pos) => t.x === s.x && t.y === s.y && t.z === s.z;
    /** A piece or creature stands on the tile. @rule 613.2 */
    const taken = (t: Pos) =>
      pieces.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) || ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z);
    const out: any[] = [];
    for (const p of pieces) {
      if ((p.state !== "living" && p.state !== "ghost") || !movedToday(p.ref)) continue;
      const i = holes.findIndex((s: any) => on(s, p));
      if (i < 0) continue;
      const other = holes[1 - i];
      const to = { x: other.x, y: other.y, z: other.z };
      if (taken(to)) continue;   // someone stands on the other Mole Hole: not moved (613.2)
      out.push(effects.move(p.ref, to));
      p.x = to.x; p.y = to.y; p.z = to.z;
    }
    return out;
  },
});
