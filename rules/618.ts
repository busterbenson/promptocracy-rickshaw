// Rule 618, Striking (P54, amended by P65). 618.1: you can punch a creature or another living player next to you (602.2), so it loses 1 heart (601.2), unless a rule protects it from punches; you can punch once a day.
// P65 (interpreted): a punch at a creature is the site's strike action (capability creature-strike), and only a living player can punch. Any creature on the board may be punched, hostile or not.
// "Unless a rule protects it from punches": a strike needs one rule that allows it and none that refuses, so a rule that protects a creature does so by refusing in its own strikeCreature hook.
// Dormant (P65): punching another living player (the engine has no action or effect that takes a player's heart by day), and "once a day" (the game records no strikes, so no rule can count them).
// 618.2 (P54, interpreted): a strike never takes a creature's last heart unless two living players flank it as 605.1 says; otherwise the creature stays at 1 heart. A strike still happens (History says who
// struck what) but the hurt is left out. A creature with no hearts in the catalog can't lose any (601.2).
import { attr, defineRule, effects, refuse } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/**
 * Whether two living players flank the creature (605.1): on opposite sides in a straight line through it, each next to it, on its level. The same check as 605's canBeDefeated,
 * written out here because a rule module may import only the engine. @rule 605.1
 */
const flanked = (ctx: any, c: Pos): boolean => {
  const living = ctx.players.filter((p: any) => p.state === "living" && p.z === c.z);
  /** Is a living player on this tile? @rule 605.1 */
  const at = (x: number, y: number) => living.some((p: any) => p.x === x && p.y === y);
  return [[1, 0], [0, 1], [1, 1], [1, -1]].some(([dx, dy]) => at(c.x + dx, c.y + dy) && at(c.x - dx, c.y - dy));
};

export default defineRule({
  rule: 618,
  /** Who may punch a creature: a living player next to it, any creature on the board (618.1). @rule 618.1 */
  strikeCreature(ctx, striker, creature) {
    const me = ctx.players.find((p) => p.ref === striker.ref);
    const c = ctx.creatures.find((x) => x.id === creature);
    if (!me || me.state !== "living") return refuse("Only a living player can punch (618.1).", 403);
    if (!c) return refuse("That creature isn't on the board.", 409);
    if (!nextTo(me, c)) return refuse("You need to be next to it to punch it (618.1).", 409);
    return null;
  },
  /** A punch takes 1 heart (618.1), never the last one unless two living players flank the creature (618.2, 605.1). @rule 618.1, 618.2 */
  afterAction(ctx, _actor, action: any) {
    if (!action || action.kind !== "strike") return [];
    const c = ctx.creatures.find((x) => x.id === action.creature);
    if (!c) return [];
    const hearts = attr(ctx.catalog.find((e: any) => e.id === c.entry), "hearts");
    if (typeof hearts !== "number") return [];                                              // 601.2: a creature with no hearts can't lose any
    const lastHeart = typeof c.hearts === "number" && c.hearts <= 1;
    return !lastHeart || flanked(ctx, c) ? [effects.hurt(c.id, 1)] : [];                    // 618.2: unflanked, a punch stops at 1 heart
  },
});
