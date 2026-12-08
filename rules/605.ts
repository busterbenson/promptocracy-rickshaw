// Rule 605, Defeating creatures.
// 605.1: when two living players stand on opposite sides of a creature with 1 heart, in a straight line through it, each next to it (602.2), the creature loses its last heart and dies (601.3).
// The line is the old 605.1's: one player at the creature's position plus a step, the other at the position minus that same step, on its level; the step can be any of the 8 directions,
// diagonals included. A creature has no facing, so "in front" and "behind" are just the two ends of the line. Only a creature with 1 heart is hurt: a creature with 2 or more is untouched,
// and a hostile or a neutral creature dies the same way. A player's action completes it (the engine runs afterAction after any action, and a hurt may name any creature on the board); a flank a
// creature makes by its own night step kills nothing until a player next acts. afterAction reads the board as the action found it, so a move is read as already made: the mover stands at action.to.
// The creature an action takes a heart from itself (a punch, 618, or a Flower given to a hostile creature, 609) is not hurt here too, which would take two; an action that takes none from it
// (another item, a Flower given to a neutral creature) leaves it to this rule.
// 605.2 (P74): when a hostile creature (602.1) dies (601.3), each living player next to it at that moment gets 3 points. A creature dies when an action takes its last heart: a punch (618, a strike) or a Flower
// (W4) given to a hostile creature (609), each taking 1 heart, or 605.1's flank. Those rules' hurts land with this action, so this rule reads the board as the action found it: the creature is struck or fed a
// Flower with 1 heart left (and hearts in the catalog, 601.2), so this action kills it.
import { attr, defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/** Whether this action itself takes a heart from the creature it names: a punch (618), or a Flower given to a hostile creature (609). @rule 605.1 */
const takesItsHeart = (ctx: any, action: any, c: any): boolean => {
  if (action.kind === "strike") return true;
  const flower = entryMadeBy(ctx.catalog, "W4", "item");
  return action.kind === "give_creature" && !!flower && action.entry === flower.id
    && attr(ctx.catalog.find((e: any) => e.id === c.entry), "temper") === "hostile";
};

/** The 4 straight lines through a tile: each step d and its opposite -d cover 2 of the 8 tiles next to it (602.2). @rule 605.1 */
const STEPS = [[1, 0], [0, 1], [1, 1], [1, -1]] as const;

/** The living players as the board stands once this action is done: a move puts the mover at its destination, a punch at a player with 1 heart left kills that player. @rule 605.1 */
const livingAfter = (ctx: any, actor: any, action: any): any[] =>
  ctx.players
    .map((p: any) => (action.kind === "move" && action.to && p.ref === actor?.ref ? { ...p, x: action.to.x, y: action.to.y, z: action.to.z ?? p.z } : p))
    .filter((p: any) => p.state === "living" && !(action.kind === "strike_player" && p.ref === action.target && typeof p.hearts === "number" && p.hearts <= 1));

/** Whether two living players stand on opposite sides of the creature, in a straight line through it, each next to it (602.2). @rule 605.1 */
const flanked = (living: any[], c: Pos): boolean => {
  /** Whether a living player stands there. @rule 605.1 */
  const at = (x: number, y: number) => living.some((p) => p.z === c.z && p.x === x && p.y === y);
  return STEPS.some(([dx, dy]) => at(c.x + dx, c.y + dy) && at(c.x - dx, c.y - dy));
};

/** Whether this action takes the creature's last heart, so it dies (601.3): a punch (618.1) or a Flower given to a hostile creature (609), with 1 heart left. @rule 605.2 */
const killedBy = (ctx: any, action: any, c: any): boolean => {
  const entry = ctx.catalog.find((e: any) => e.id === c.entry);
  if (typeof attr(entry, "hearts") !== "number") return false;            // 601.2: a creature with no hearts can't lose any
  if (typeof c.hearts !== "number" || c.hearts !== 1) return false;       // only the last heart kills
  if (action.kind === "strike") return true;                              // 618: a punch takes 1 heart
  const flower = entryMadeBy(ctx.catalog, "W4", "item");
  return action.kind === "give_creature" && !!flower && action.entry === flower.id;   // 609.1: a hostile creature eats a Flower and loses 1 heart
};

export default defineRule({
  rule: 605,
  /** After an action: a punch or a Flower that kills a hostile creature scores for the players next to it (605.2); a creature with 1 heart flanked by two living players loses it (605.1). @rule 605.2 */
  afterAction(ctx, actor, action: any) {
    if (!action) return [];
    const out: any[] = [];
    const ownId = action.kind === "strike" || action.kind === "give_creature"
      ? (action.creature && typeof action.creature === "object" ? action.creature.id : action.creature) : null;
    /** Whether the creature is hostile (602.1), so its death scores. @rule 605.2 */
    const hostileDies = (c: any) => attr(ctx.catalog.find((e: any) => e.id === c.entry), "temper") === "hostile";
    /** 3 points to each living player next to the creature when it dies. @rule 605.2 */
    const score = (c: any, living: any[]) => living.filter((p: any) => nextTo(p, c)).map((p: any) => effects.points(p.ref, 3, "next to a hostile creature when it died (605.2)"));
    const own = ownId === null ? undefined : ctx.creatures.find((x: any) => x.id === ownId);
    if (own && hostileDies(own) && killedBy(ctx, action, own)) out.push(...score(own, ctx.players.filter((p: any) => p.state === "living")));
    /** @rule 605.1 */
    const living = livingAfter(ctx, actor, action);
    for (const c of ctx.creatures) {
      if (c.id === ownId && takesItsHeart(ctx, action, c)) continue;                      // 618 / 609 take that heart themselves
      const entry = ctx.catalog.find((e: any) => e.id === c.entry);
      if (typeof attr(entry, "hearts") !== "number" || c.hearts !== 1) continue;          // 601.2 and a last heart only
      if (!flanked(living, c)) continue;
      out.push(effects.hurt(c.id, 1));
      if (hostileDies(c)) out.push(...score(c, living));
    }
    return out;
  },
});
