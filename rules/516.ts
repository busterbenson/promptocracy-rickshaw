// Rule 516, Raincloud days (P43). Each night this rule rolls a 1 in 7 chance for the day that follows (516.1, 516.2). On a raincloud day a
// raincloud appears, told in the night's log, over a random charted tile no creature or structure is on (516.2); a Golden Flower grows on that
// tile at once (516.1, 516.3), and a living player standing there gets an Umbrella (516.1, 516.3). The Golden Flower and the Umbrella are the
// catalog entries P43 made; the Golden Flower is never placed at random when it is built (701.5), and while either is missing the rule does
// nothing (703.4). The engine can't put a structure on a tile a piece stands on, so when a player stands there the flower doesn't grow yet
// (that part waits for the power, 107.10); the player still gets the Umbrella.
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** A day is a raincloud day 1 time in 7. @rule 516.1 */
const CHANCE = 1 / 7;

/** The Golden Flower, the structure P43 made. @rule 516.3 */
const flowerOf = (ctx: any) => entryMadeBy(ctx.catalog, "P43", "structure");
/** The Umbrella, the item P43 made. @rule 516.3 */
const umbrellaOf = (ctx: any) => entryMadeBy(ctx.catalog, "P43", "item");

export default defineRule({
  rule: 516,
  /** The Golden Flower is never placed at random when it is built: this rule says where it grows. @rule 516.3 */
  placement(ctx, entry) {
    const flower = flowerOf(ctx);
    return flower && entry.id === flower.id ? null : undefined;
  },
  /** Roll for the day that follows; on a raincloud day the raincloud appears, the flower grows and the player there gets an umbrella. @rule 516.1, 516.2, 516.3 */
  night(ctx) {
    const flower = flowerOf(ctx);
    const umbrella = umbrellaOf(ctx);
    if (!flower || !umbrella) return [];
    if (ctx.rng() >= CHANCE) return [];
    /** A charted tile no creature or structure is on (a player may stand there). @rule 516.2 */
    const open = (t: Pos) =>
      !ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z) && !structureAt(ctx, t.x, t.y, t.z);
    const options = (ctx.tiles.list() as Pos[]).filter(open);
    if (!options.length) return [];   // no tile qualifies: none appears (516.2)
    const t = options[Math.floor(ctx.rng() * options.length)];
    const tile = { x: t.x, y: t.y, z: t.z };
    const out: any[] = [effects.log(`A raincloud appears over the tile at ${t.x}, ${t.y}, ${t.z} (516.1).`)];
    const standing = ctx.players.filter((p) => p.x === t.x && p.y === t.y && p.z === t.z);
    // 516.1: the flower grows at once; the engine can't place it under a piece, so with a piece there it waits (dormant, 107.10)
    if (!standing.length) out.push(effects.place(flower.id, tile));
    for (const p of standing) if (p.state === "living") out.push(effects.grant(p.ref, umbrella.id));
    return out;
  },
});
