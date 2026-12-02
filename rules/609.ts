// Rule 609, Flowers for creatures (commission W9). A player next to a creature (602.2) can give it a Flower (the item W4 made). The site moves it: the giver loses one
// and the creature holds it. Then a hostile creature (602.1) eats the Flower and loses 1 heart (at 0 it dies and leaves the board, 601.3, 603.2); a neutral one keeps it.
// A creature with no hearts in the catalog can't lose any (601.2), so it only eats the Flower.
// 609.2 (P39): the first living player each day to give a Flower to a hostile creature gets 3 points. "First" is read from ctx.today.gives, which lists what every
// player gave today before this give; the site holds the give back (a 409) if another give to a creature landed first.
import { attr, defineRule, effects, entryMadeBy, refuse } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/**
 * Whether two living players flank the creature (605.1): on opposite sides in a straight line through it, each next to it, on its level. The same check as 605's canBeDefeated,
 * written out here because a rule module may import only the engine (the bundler's lint refuses "./605.ts"). @rule 605.1
 */
const flanked = (ctx: any, c: Pos): boolean => {
  const living = ctx.players.filter((p: any) => p.state === "living" && p.z === c.z);
  /** Is a living player on this tile? @rule 605.1 */
  const at = (x: number, y: number) => living.some((p: any) => p.x === x && p.y === y);
  return [[1, 0], [0, 1], [1, 1], [1, -1]].some(([dx, dy]) => at(c.x + dx, c.y + dy) && at(c.x - dx, c.y - dy));
};

/** The creature a give names, whether the engine hands its id or the creature itself. @rule 609.1 */
const findCreature = (ctx: any, c: any) => (c && typeof c === "object" ? ctx.creatures.find((x: any) => x.id === c.id) ?? c : ctx.creatures.find((x: any) => x.id === c));

/** A creature's temper: hostile, or neutral when its entry has none. @rule 602.1 */
const isHostile = (ctx: any, creature: any) => attr(ctx.catalog.find((e: any) => e.id === creature.entry), "temper") === "hostile";

/** The 3 points for the first Flower a living player gives a hostile creature today: none when anyone already gave a hostile creature a Flower today (ctx.today.gives, which has not got this give yet). @rule 609.2 */
const firstFlowerPoints = (ctx: any, giver: any, flowerId: string): any[] => {
  const me = ctx.players.find((p: any) => p.ref === giver.ref);
  if (!me || me.state !== "living") return [];
  /** A creature entry whose temper is hostile. @rule 602.1 */
  const hostileEntry = (id: string) => attr(ctx.catalog.find((e: any) => e.id === id), "temper") === "hostile";
  const earlier = ctx.today.gives.some((g: any) => g.entry === flowerId && g.to.creature !== undefined && hostileEntry(g.to.entry));
  return earlier ? [] : [effects.points(me.ref, 3, "the first Flower to a hostile creature today (609.2)")];
};

export default defineRule({
  rule: 609,
  /** @rule 609.1 */
  giveCreature(ctx, giver, creature, entry) {
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!flower || entry !== flower.id) return undefined;          // 703.4: nothing to act on; other items aren't this rule's
    const me = ctx.players.find((p) => p.ref === giver.ref);
    const c = findCreature(ctx, creature);
    if (!me) return refuse("Only a player can give a creature a flower (609.1).", 403);
    if (!c) return refuse("Say which creature to give it to.", 400);
    if (!nextTo(me, c)) return refuse("You can give a creature a flower only when you are next to it (609.1).", 409);
    return null;
  },
  /** @rule 609.1 */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "give_creature") return [];
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!flower || action.entry !== flower.id) return [];          // 703.4; other items aren't this rule's
    const c = findCreature(ctx, action.creature);
    if (!c || !isHostile(ctx, c)) return [];                       // a neutral creature keeps it
    const out: any[] = [effects.eat(c.id, flower.id)];
    const hearts = attr(ctx.catalog.find((e: any) => e.id === c.entry), "hearts");
    // 605.1 prevails (108.1, P12): the last heart goes only while two living players flank the creature; unflanked, a Flower still hurts it but stops at 1 heart
    const lastHeart = typeof c.hearts === "number" && c.hearts <= 1;
    if (typeof hearts === "number" && (!lastHeart || flanked(ctx, c))) out.push(effects.hurt(c.id, 1)); // 601.2: a creature with no hearts can't lose any
    out.push(...firstFlowerPoints(ctx, actor, flower.id));         // 609.2
    return out;
  },
});
