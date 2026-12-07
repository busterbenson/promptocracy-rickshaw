// Rule 529, The Era Dice (W26). The Era Dice is the 2 by 2 structure W26 makes. It is never placed at random when it is built (701.5):
// on the night an Era ends (ctx.eraEnded), for the Era that starts the next day, one Era Dice appears on a spot picked at random from those
// where its 4 tiles are charted, on one level, and no piece, creature or structure is on them; none appears when no spot qualifies (529.2).
// Its hidden nature is worked out by rule 530 from the dice itself, so it never changes and nothing shows it (529.3). Its random colors and
// symbols are one of the entry's saved drawings, picked at random when it is placed (the place effect's `variant`; the entry's `drawings` counts them), so the
// dice looks different from one Era to the next once the entry has more than one drawing. While the entry is not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The Era Dice, the structure W26 makes. @rule 529.2 */
const diceOf = (ctx: any) => entryMadeBy(ctx.catalog, "W26", "structure");
/** The dice's footprint, the 2 by 2 tiles W26 gave it, from its lowest corner. @rule 529.2 */
const W = 2;
/** @rule 529.2 */
const H = 2;
/** The most saved drawings an entry can have (the place effect's variant is 0 to 19). @rule 529.1 */
const MAX_VARIANTS = 20;

export default defineRule({
  rule: 529,
  /** The Era Dice is not placed when it is built: it appears when an Era starts. @rule 529.2, 701.5 */
  placement(ctx, entry) {
    const dice = diceOf(ctx);
    return dice && entry.id === dice.id ? null : undefined;
  },
  /** On the night an Era ends, one Era Dice appears for the next Era. @rule 529.1, 529.2, 529.3, 529.4 */
  night(ctx) {
    const dice = diceOf(ctx);
    if (!dice || !ctx.eraEnded) return [];
    /** A charted tile no piece, creature or structure is on. @rule 529.1, 529.2 */
    const free = (t: Pos) =>
      ctx.tiles.has(t.x, t.y, t.z) &&
      !ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);
    /** Every one of the dice's tiles from this corner is charted and unoccupied. @rule 529.1, 701.5 */
    const fits = (t: Pos) => {
      for (let dx = 0; dx < W; dx++) for (let dy = 0; dy < H; dy++) if (!free({ x: t.x + dx, y: t.y + dy, z: t.z })) return false;
      return true;
    };
    const spots = (ctx.tiles.list() as Pos[]).filter(fits);
    if (!spots.length) return [];   // no spot qualifies: none appears (529.2)
    const t = spots[Math.floor(ctx.rng() * spots.length)];
    // Random colors and symbols (529.1): one of the entry's saved drawings, at random. An entry with no saved drawing is placed as it is.
    const drawings = Number.isInteger(dice.drawings) && dice.drawings > 0 ? Math.min(dice.drawings, MAX_VARIANTS) : 0;
    const variant = drawings ? Math.floor(ctx.rng() * drawings) : undefined;
    return [effects.place(dice.id, { x: t.x, y: t.y, z: t.z }, variant === undefined ? undefined : { variant })];
  },
});
