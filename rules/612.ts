// Rule 612, The Mole (W14). On a night when no Mole Hole is on the board, the Mole (the creature W14 makes) appears on a random charted tile
// no piece, creature or structure is on, and digs two Mole Holes (the 1x1 structure W14 makes) on two more such tiles (612.1, 612.2). The Mole
// Holes stay until an Era ends (614.1), so the Mole comes once in each Era. Neither entry is placed at random when it is built (701.5); while
// either is missing from the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The Mole, the creature W14 makes. @rule 612.2 */
const moleOf = (ctx: any) => entryMadeBy(ctx.catalog, "W14", "creature");
/** A Mole Hole, the structure W14 makes. @rule 612.2 */
const holeOf = (ctx: any) => entryMadeBy(ctx.catalog, "W14", "structure");

export default defineRule({
  rule: 612,
  /** The Mole and the Mole Hole are never placed at random when they are built: this rule says where they go. @rule 612.2 */
  placement(ctx, entry) {
    const mole = moleOf(ctx);
    const hole = holeOf(ctx);
    if (mole && entry.id === mole.id) return null;
    if (hole && entry.id === hole.id) return null;
    return undefined;
  },
  /** The Mole appears and digs two Mole Holes, on a night no Mole Hole is on the board. @rule 612.1, 612.2 */
  night(ctx) {
    const mole = moleOf(ctx);
    const hole = holeOf(ctx);
    if (!mole || !hole) return [];
    if ((ctx.structures ?? []).some((s: any) => s.entry === hole.id)) return [];   // this Era's Mole Holes are still open (612.2)
    /** A tile no piece, creature or structure is on. @rule 612.2 */
    const clear = (t: Pos) =>
      !ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);
    const options = (ctx.tiles.list() as Pos[]).filter(clear).map((t) => ({ x: t.x, y: t.y, z: t.z }));
    if (options.length < 3) return [];   // fewer than three tiles qualify: none of them comes (612.2)
    /** One of the qualifying tiles at random, never the same one twice. @rule 612.1, 612.2 */
    const pick = () => options.splice(Math.floor(ctx.rng() * options.length), 1)[0];
    const at = pick();
    const first = pick();
    const second = pick();
    return [effects.appear(mole.id, at), effects.place(hole.id, first), effects.place(hole.id, second)];
  },
});
