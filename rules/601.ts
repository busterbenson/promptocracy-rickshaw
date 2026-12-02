// Rule 601, Hearts: a creature's hearts are catalog data (601.2); a player's hearts start at hearts.start (601.1, the site sets them at join).
// Reaching 0 is dying (601.3, applied by the engine's night board with rule 603). This module defines the attribute.
// 601.4 (P34): a living player who picks up a Flower (W4) from a tile (511.3) gets 1 heart back, up to the most they can have (601.1).
// It happens on the same move rule 511 hands out the Flower on (511.3): the heal effect gives the heart back after the move, never above hearts.start and never to a player who is not living.
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

/** The attribute this rule defines (703.1): a creature's hearts. A creature with none can't lose any (601.2). */
export const attributes = [
  { key: "hearts", type: "number", whole: true, min: 0, kinds: ["creature"], missing: "Can't be hurt", meaning: "How many hearts the creature has. At 0 it dies (601.3)." },
];

export default defineRule({
  rule: 601,
  /**
   * A living player who picks up a Flower (W4) from a tile gets 1 heart back; the engine stops it at the most they can have (601.1). That is a move onto the
   * Flower lying on the board (P33's structure, 511.2-511.3), or onto the Golden Flower (P43's, 516.4) on a day they have not yet picked a Flower: the same
   * once-a-day test 516.4 uses, so a second visit that gives no Flower heals nothing. While the Flower item is missing from the catalog nothing happens (703.4). @rule 601.4
   */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!flower) return [];
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const s = structureAt(ctx, action.to.x, action.to.y, action.to.z);
    if (!s) return [];
    const lying = entryMadeBy(ctx.catalog, "P33", "structure"), golden = entryMadeBy(ctx.catalog, "P43", "structure");
    if (lying && s.entry === lying.id) return [effects.heal(me.ref, 1)];
    const pickedToday = (ctx.today?.pickups ?? []).some((k: any) => k.player === me.ref && k.entry === flower.id);
    if (golden && s.entry === golden.id && !pickedToday) return [effects.heal(me.ref, 1)];
    return [];
  },
});
