// Rule 511, Flowers on the board (P33). Each night one Flower is put on the board, lying on a random charted tile that no piece, creature or
// structure is on (511.1, 511.2). On the board it is the 1x1 structure entry P33 made, never placed at random when it is built (701.5). The first
// living player to move onto it by their own move gets one Flower (W4), and the Flower lying there leaves the board (511.3); they also get 1 point (511.4, P89). While either entry is
// missing from the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The Flower lying on the board, the structure P33 made. @rule 511.2 */
const lyingOf = (ctx: any) => entryMadeBy(ctx.catalog, "P33", "structure");
/** The Flower a player picks up, the item W4 makes. @rule 511.1 */
const flowerOf = (ctx: any) => entryMadeBy(ctx.catalog, "W4", "item");

export default defineRule({
  rule: 511,
  /** The Flower on the board is never placed at random when it is built: this rule says where it appears. @rule 511.2 */
  placement(ctx, entry) {
    const lying = lyingOf(ctx);
    return lying && entry.id === lying.id ? null : undefined;
  },
  /** The first living player to move onto the Flower picks it up, and gets 1 point for it. @rule 511.1, 511.3, 511.4 */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const lying = lyingOf(ctx);
    const flower = flowerOf(ctx);
    if (!lying || !flower) return [];
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const s = structureAt(ctx, action.to.x, action.to.y, action.to.z);
    if (!s || s.entry !== lying.id) return [];
    return [
      effects.grant(me.ref, flower.id),
      effects.remove({ structure: s.id }),
      effects.points(me.ref, 1, "picking up a Flower"),   // 511.4
    ];
  },
  /** One Flower a night, on a random charted tile nothing is on. @rule 511.1, 511.2 */
  night(ctx) {
    const lying = lyingOf(ctx);
    const flower = flowerOf(ctx);
    if (!lying || !flower) return [];
    /** A tile no piece, creature or structure is on. @rule 511.2 */
    const clear = (t: Pos) =>
      !ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);
    const options = (ctx.tiles.list() as Pos[]).filter(clear);
    if (!options.length) return [];   // no tile qualifies: none appears (511.2)
    const t = options[Math.floor(ctx.rng() * options.length)];
    return [effects.place(lying.id, { x: t.x, y: t.y, z: t.z })];
  },
});
