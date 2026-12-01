// Rule 609, Flowers for creatures (commission W9). A player next to a creature (602.2) can give it a Flower (the item W4 made). The site moves it: the giver loses one
// and the creature holds it. Then a hostile creature (602.1) eats the Flower and loses 1 heart (at 0 it dies and leaves the board, 601.3, 603.2); a neutral one keeps it.
// A creature with no hearts in the catalog can't lose any (601.2), so it only eats the Flower.
// 609.2 (P39): the first living player each day to give a Flower to a hostile creature gets 3 points. Dormant: the game records only the acting
// player's own gives today (ctx.turn.given), not whether another player already gave a hostile creature a Flower today, so no one can be
// told to be first. Until the game records each day's gives to creatures, this part gives no points.
import { attr, defineRule, effects, entryMadeBy, refuse } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Next to means 1 step away, diagonals included, on the same level. @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

/** The creature a give names, whether the engine hands its id or the creature itself. @rule 609.1 */
const findCreature = (ctx: any, c: any) => (c && typeof c === "object" ? ctx.creatures.find((x: any) => x.id === c.id) ?? c : ctx.creatures.find((x: any) => x.id === c));

/** A creature's temper: hostile, or neutral when its entry has none. @rule 602.1 */
const isHostile = (ctx: any, creature: any) => attr(ctx.catalog.find((e: any) => e.id === creature.entry), "temper") === "hostile";

/** The 3 points for the first Flower given to a hostile creature today. Dormant: who gave first today is not recorded, so it gives none. @rule 609.2 */
const firstFlowerPoints = (_ctx: any, _giver: any): any[] => [];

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
    if (typeof hearts === "number") out.push(effects.hurt(c.id, 1)); // 601.2: a creature with no hearts can't lose any
    out.push(...firstFlowerPoints(ctx, actor));                    // 609.2: dormant, gives nothing yet
    return out;
  },
});
