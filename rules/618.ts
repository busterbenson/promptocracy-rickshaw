// Rule 618, Striking (P54, amended by P65). 618.1: you can punch a creature or another living player next to you (602.2), so it loses 1 heart (601.2), unless a rule protects it from punches; you can punch once a day.
// P65 (interpreted): a punch at a creature is the site's strike action (capability creature-strike), a punch at a player is the site's strike of a player (capability player-strike), and only a living player can punch.
// Any creature on the board may be punched, hostile or not, and any other living player: no rule protects either from punches, and a punch may take a player's last heart (601.3: a player at 0 hearts dies).
// "Once a day" is one punch a day for a living player, whoever or whatever they punch: the day's strikes (ctx.today.strikes, of players and of creatures) are the record, so a strike of a creature uses the day's punch.
// "Unless a rule protects it from punches": a strike needs one rule that allows it and none that refuses, so a rule that protects a creature or a player does so by refusing in its own strikeCreature or strikePlayer hook.
// 618.2 (P54, interpreted): a strike never takes a creature's last heart unless two living players flank it as 605.1 says; otherwise the creature stays at 1 heart. A strike still happens (History says who
// struck what) but the hurt is left out. A creature with no hearts in the catalog can't lose any (601.2). 618.2 is about creatures; a player's last heart is taken like any other.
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

/** Whether this player has already punched today: any strike of theirs today, of a creature or of a player, is the day's punch (618.1). @rule 618.1 */
const punchedToday = (ctx: any, ref: string): boolean => (ctx.today?.strikes ?? []).some((s: any) => s.striker === ref);

export default defineRule({
  rule: 618,
  /** Who may punch a creature: a living player next to it who hasn't punched today, any creature on the board (618.1). @rule 618.1 */
  strikeCreature(ctx, striker, creature) {
    const me = ctx.players.find((p) => p.ref === striker.ref);
    const c = ctx.creatures.find((x) => x.id === creature);
    if (!me || me.state !== "living") return refuse("Only a living player can punch (618.1).", 403);
    if (!c) return refuse("That creature isn't on the board.", 409);
    if (!nextTo(me, c)) return refuse("You need to be next to it to punch it (618.1).", 409);
    if (punchedToday(ctx, striker.ref)) return refuse("You can punch once a day, and you already have (618.1).", 409);
    return null;
  },
  /** Who may punch another player: a living player next to another living player, once a day (618.1). @rule 618.1 */
  strikePlayer(ctx, striker, target) {
    const me = ctx.players.find((p) => p.ref === striker.ref);
    const other = ctx.players.find((p) => p.ref === target);
    if (!me || me.state !== "living") return refuse("Only a living player can punch (618.1).", 403);
    if (!other || other.state !== "living") return refuse("You can punch only another living player (618.1).", 409);
    if (!nextTo(me, other)) return refuse("You need to be next to them to punch them (618.1).", 409);
    if (punchedToday(ctx, striker.ref)) return refuse("You can punch once a day, and you already have (618.1).", 409);
    return null;
  },
  /** A punch takes 1 heart (618.1): from a creature, never its last one unless two living players flank it (618.2, 605.1); from a player, any heart. @rule 618.1, 618.2 */
  afterAction(ctx, _actor, action: any) {
    if (action?.kind === "strike_player" && typeof action.target === "string") return [effects.hurtPlayer(action.target, 1)];
    if (!action || action.kind !== "strike") return [];
    const c = ctx.creatures.find((x) => x.id === action.creature);
    if (!c) return [];
    const hearts = attr(ctx.catalog.find((e: any) => e.id === c.entry), "hearts");
    if (typeof hearts !== "number") return [];                                              // 601.2: a creature with no hearts can't lose any
    const lastHeart = typeof c.hearts === "number" && c.hearts <= 1;
    return !lastHeart || flanked(ctx, c) ? [effects.hurt(c.id, 1)] : [];                    // 618.2: unflanked, a punch stops at 1 heart
  },
});
