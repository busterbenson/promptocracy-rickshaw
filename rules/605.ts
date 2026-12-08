// Rule 605, Defeating creatures. Only 605.2 is left: 605.1 (a creature could be defeated only while two living players flanked it) is repealed, Buster 12-08: "Any rule that
// removes the last heart from a creature kills it." A creature that loses its last heart dies (601.3), whichever rule takes it, and flanking takes no heart by itself.
// 605.2 (P74): when a hostile creature (602.1) dies (601.3), each living player next to it at that moment gets 3 points. Today a creature dies only
// when an action takes its last heart: a punch (618, a strike) or a Flower (W4) given to a hostile creature (609), each taking 1 heart. Those rules' hurts land with
// this action, so this rule reads the board as the action found it: the creature is struck or fed a Flower with 1 heart left (and hearts in the catalog, 601.2), so this action kills it.
import { attr, defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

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
