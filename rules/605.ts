// Rule 605, Defeating creatures. A creature can be defeated only while two living players flank it: each next to it (602.2), on the same level,
// on opposite sides in a straight line through it (one at the creature's position plus a step, the other at the creature's position minus that
// same step; the step can be any of the 8 directions, diagonals included). A creature has no facing, so "in front" and "behind" are just the two
// ends of that line. `canBeDefeated` is the check; the rules that take a creature's hearts (609, 618) carry it out themselves.
// 605.2 (P74): when a hostile creature (602.1) dies (601.3), each living player next to it at that moment gets 3 points. Today a creature dies only
// when an action takes its last heart: a punch (618) or a Flower (W4) given to a hostile creature (609), each taking 1 heart, and each taking the
// last one only while two living players flank it (605.1). Those rules' hurts land with this action, so this rule reads the board as the action
// found it: the creature is struck or fed a Flower with 1 heart left (and hearts in the catalog, 601.2) while flanked, so this action kills it.
import { attr, defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };
type Ctx = { players: { x: number; y: number; z: number; state: string }[] };

/** The 4 straight lines through a tile: each step d and its opposite -d cover 2 of the 8 tiles next to it (602.2). @rule 605.1 */
const STEPS = [[1, 0], [0, 1], [1, 1], [1, -1]] as const;

/** Whether the creature is flanked by two living players right now, so it can be defeated. @rule 605.1 */
export function canBeDefeated(ctx: Ctx, creature: Pos): boolean {
  const living = ctx.players.filter((p) => p.state === "living" && p.z === creature.z);
  /** @rule 605.1 */
  const at = (x: number, y: number) => living.some((p) => p.x === x && p.y === y);
  return STEPS.some(([dx, dy]) => at(creature.x + dx, creature.y + dy) && at(creature.x - dx, creature.y - dy));
}

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/** Whether this action takes the creature's last heart, so it dies (601.3): a punch (618) or a Flower given to a hostile creature (609), with 1 heart left, while flanked (605.1). @rule 605.2 */
const killedBy = (ctx: any, action: any, c: any): boolean => {
  const entry = ctx.catalog.find((e: any) => e.id === c.entry);
  if (typeof attr(entry, "hearts") !== "number") return false;            // 601.2: a creature with no hearts can't lose any
  if (typeof c.hearts !== "number" || c.hearts !== 1) return false;       // only the last heart kills
  if (!canBeDefeated(ctx, c)) return false;                               // 605.1: the last heart goes only while flanked
  if (action.kind === "strike") return true;                              // 618: a punch takes 1 heart
  const flower = entryMadeBy(ctx.catalog, "W4", "item");
  return action.kind === "give_creature" && !!flower && action.entry === flower.id;   // 609.1: a hostile creature eats a Flower and loses 1 heart
};

export default defineRule({
  rule: 605,
  /** When an action kills a hostile creature, each living player next to it gets 3 points. @rule 605.2 */
  afterAction(ctx, _actor, action: any) {
    if (!action || (action.kind !== "strike" && action.kind !== "give_creature")) return [];
    const id = action.creature && typeof action.creature === "object" ? action.creature.id : action.creature;
    const c = ctx.creatures.find((x: any) => x.id === id);
    if (!c) return [];
    if (attr(ctx.catalog.find((e: any) => e.id === c.entry), "temper") !== "hostile") return [];   // 602.1: only a hostile creature
    if (!killedBy(ctx, action, c)) return [];
    return ctx.players
      .filter((p: any) => p.state === "living" && nextTo(p, c))
      .map((p: any) => effects.points(p.ref, 3, "next to a hostile creature when it died (605.2)"));
  },
});
