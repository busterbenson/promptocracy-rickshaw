// Rule 624, The Water of Rest (commission W29). A living player next to the Water Fairy (the creature W29 makes, 602.2) gets one Water of Rest
// (the item W29 makes), once in each Era (624.1). It is given right after their own move that ends next to her, and at night to each player living
// then who stands next to her (624.2). "Once in each Era" is kept by the grant's once id, one per Era number (ctx.era), so a player gets at most one
// in each Era, whether or not they still hold it. While either entry is missing from the catalog, or before day 1 (no Era), it does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to: on the same level, 1 step away, diagonals included. @rule 602.2, 624.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/** The once id for this Era: one Water of Rest per player per Era. @rule 624.2 */
const onceFor = (era: number) => `w29-water-of-rest-era-${era}`;

/** The Era number being played, or null before day 1. @rule 624.1 */
const eraOf = (ctx: any): number | null => (Number.isInteger(ctx.era?.era) && ctx.era.era >= 1 ? ctx.era.era : null);

/** The Water Fairy and the Water of Rest, the creature and the item W29 makes. @rule 624.2 */
const entriesOf = (ctx: any) => ({ fairy: entryMadeBy(ctx.catalog, "W29", "creature"), water: entryMadeBy(ctx.catalog, "W29", "item") });

/** Whether a tile is next to a Water Fairy on the board. @rule 624.1, 624.2 */
const nearFairy = (ctx: any, fairyId: string, t: Pos) => (ctx.creatures ?? []).some((c: any) => c.entry === fairyId && nextTo(c, t));

export default defineRule({
  rule: 624,
  /** A living player whose own move ends next to the Water Fairy gets one Water of Rest, once in each Era. @rule 624.1, 624.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const { fairy, water } = entriesOf(ctx);
    const era = eraOf(ctx);
    if (!fairy || !water || era === null) return [];
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor?.ref);
    if (!me || me.state !== "living") return [];
    const to = { x: action.to.x, y: action.to.y, z: typeof action.to.z === "number" ? action.to.z : 0 };
    if (!nearFairy(ctx, fairy.id, to)) return [];
    return [effects.grant(me.ref, water.id, 1, { once: onceFor(era) })];
  },
  /** At night, each living player next to the Water Fairy gets one Water of Rest, once in each Era. @rule 624.1, 624.2 */
  night(ctx: any) {
    const { fairy, water } = entriesOf(ctx);
    const era = eraOf(ctx);
    if (!fairy || !water || era === null) return [];
    return (ctx.players ?? [])
      .filter((p: any) => p.state === "living" && nearFairy(ctx, fairy.id, p))
      .map((p: any) => effects.grant(p.ref, water.id, 1, { once: onceFor(era) }));
  },
});
