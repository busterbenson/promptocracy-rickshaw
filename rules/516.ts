// Rule 516, Raincloud days (P43). Each night this rule rolls a 1 in 7 chance for the day that follows (516.1, 516.2). On a raincloud day a
// raincloud appears, told in the night's log, over a random charted tile no creature or structure is on (516.2); a Golden Flower grows on that
// tile at once (516.1, 516.3), and a living player standing there gets an Umbrella (516.1, 516.3). The Golden Flower and the Umbrella are the
// catalog entries P43 made; the Golden Flower is never placed at random when it is built (701.5), and while either is missing the rule does
// nothing (703.4). The flower grows at once even when a piece stands on the tile: it is placed under it ({under: true}) and the board draws the piece in front.
import { attr, defineRule, effects, entryMadeBy, refuse, structureAt } from "promptocracy/engine";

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
  /**
   * A living player who moves onto the Golden Flower's tile picks a Flower (W4) from it, at most once a day; the Golden Flower stays (Buster, 2026-12-01). "Once a day" is read from
   * ctx.today.pickups: a player who has already been handed a Flower by a rule after an action today (this one or rule 511's) gets none. @rule 516.4
   */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const golden = flowerOf(ctx);
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!golden || !flower) return [];
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const s = structureAt(ctx, action.to.x, action.to.y, action.to.z);
    if (!s || s.entry !== golden.id) return [];
    if (ctx.today.pickups.some((k: any) => k.player === me.ref && k.entry === flower.id)) return [];
    return [effects.grant(me.ref, flower.id)];
  },
  /** A living player standing on the Golden Flower's tile can't be bitten by a hostile creature (602.5). @rule 516.5 */
  biteAllowed(ctx: any, creature: any, player: any) {
    if (player.state !== "living") return null;
    if (attr(ctx.catalog.find((e: any) => e.id === creature.entry), "temper") !== "hostile") return null;
    const golden = flowerOf(ctx);
    if (!golden) return null;
    const s = structureAt(ctx, player.x, player.y, player.z);
    return s && s.entry === golden.id ? refuse("A living player on the Golden Flower's tile can't be bitten by a hostile creature (516.5).") : null;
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
    // 516.1: the flower grows at once, under a piece if one stands there
    out.push(effects.place(flower.id, tile, { under: true }));
    for (const p of standing) if (p.state === "living") out.push(effects.grant(p.ref, umbrella.id));
    return out;
  },
});
