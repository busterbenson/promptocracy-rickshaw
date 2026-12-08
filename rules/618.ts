// Rule 618, Striking (P54, amended by P65). 618.1: you can punch a creature or another living player next to you (602.2), so it loses 1 heart (601.2), unless a rule protects it from punches; you can punch once a day.
// P65 (interpreted): a punch at a creature is the site's strike action (capability creature-strike), a punch at a player is the site's strike of a player (capability player-strike), and only a living player can punch.
// Any creature on the board may be punched, hostile or not, and any other living player: no rule protects either from punches, and a punch may take a player's last heart (601.3: a player at 0 hearts dies).
// "Once a day" is one punch a day for a living player, whoever or whatever they punch: the day's strikes (ctx.today.strikes, of players and of creatures) are the record, so a strike of a creature uses the day's punch.
// "Unless a rule protects it from punches": a strike needs one rule that allows it and none that refuses, so a rule that protects a creature or a player does so by refusing in its own strikeCreature or strikePlayer hook.
// 618.2 (P65, interpreted; Buster's ruling 12-08, "a punch must be able to kill"): a punch takes a creature's last heart like any other, flanked or not; 605.1 excepts a punch. A creature with no hearts in the catalog can't lose any (601.2).
import { attr, defineRule, effects, refuse } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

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
  /** A punch takes 1 heart (618.1): from a creature, its last one too, flanked or not (618.2, 605.1's exception); from a player, any heart. @rule 618.1, 618.2 */
  afterAction(ctx, _actor, action: any) {
    if (action?.kind === "strike_player" && typeof action.target === "string") return [effects.hurtPlayer(action.target, 1)];
    if (!action || action.kind !== "strike") return [];
    const c = ctx.creatures.find((x) => x.id === action.creature);
    if (!c) return [];
    const hearts = attr(ctx.catalog.find((e: any) => e.id === c.entry), "hearts");
    if (typeof hearts !== "number") return [];                                              // 601.2: a creature with no hearts can't lose any
    return [effects.hurt(c.id, 1)];                                                         // 618.2: the last heart goes too, flanked or not
  },
});
