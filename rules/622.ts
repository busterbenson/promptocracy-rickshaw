// Rule 622, Snowy Fur for gold (commission W21). From the day after they get it, a player can turn Charlie's Snowy Fur (the item W21 made) into a
// random 1 to 5 Gold Coins (I3), and a fur not turned in by the 5th day after it was given disappears with no gold (622.1).
// Turning one in (the useItem hook, capability item-use): a living player who holds a fur can use it up once their oldest fur was acquired on an earlier day than today. The site takes that oldest unit and gives the
// Gold Coins in the same batch: 1 to 5, the rule's own draw from ctx.rng. A fur is dated by the day it came to its holder (ctx.players[i].acquired, oldest first): the day a move gave it (621.2), or the day a give or a pass
// brought it, so a fur given on to someone counts from the day they got it.
// Holding (622.3, the night hook, the `points` effect): each night a living player holding at least one fur as the night begins gets 10 points.
// Disappearing (the night hook, the `take` effect): a fur is still usable all through the 5th day after it was acquired, and at the end of that day, if it was not turned in, it is taken with no gold, oldest first.
import { defineRule, effects, entryMadeBy, refuse } from "promptocracy/engine";

/** The fewest and most Gold Coins a fur turns into. @rule 622.1 */
export const GOLD = { min: 1, max: 5 } as const;

/** The day after it is given a fur can be turned in, and the day it disappears by, counted from the day it was given. @rule 622.1 */
export const DAYS = { from: 1, by: 5 } as const;

/** The points a living player who holds a fur gets each night. @rule 622.3 */
export const HOLD_POINTS = 10;

/** The catalog entry of the Gold Coins a fur turns into (I3, named in 622.1), when the catalog has it as an item. @rule 622.1 */
const goldOf = (ctx: any) => (ctx.catalog ?? []).find((e: any) => e.id === "I3" && e.kind === "item");

/** Charlie's Snowy Fur, the item commission W21 made, when the catalog has it. @rule 622.1 */
const furOf = (ctx: any) => entryMadeBy(ctx.catalog, "W21", "item");

/** The days the player's furs were acquired, oldest first, one per fur held. @rule 622.1 */
const daysOf = (p: any, fur: string): number[] => (p?.acquired?.[fur] ?? []).slice(0, p?.items?.[fur] ?? 0);

export default defineRule({
  rule: 622,
  /** A living player can use up a fur from the day after they got it (the oldest one counts: it is the one the site takes); other items are not this rule's. @rule 622.1 */
  useItem(ctx: any, user: any, entry: string) {
    const fur = furOf(ctx);
    if (!fur || entry !== fur.id) return undefined;
    const me = (ctx.players ?? []).find((p: any) => p.ref === user.ref);
    if (!me || me.state !== "living") return refuse("Only a living player can turn a fur into gold (622.1).", 403);
    if (!goldOf(ctx)) return refuse("There are no Gold Coins to turn it into (622.1).", 409);
    const days = daysOf(me, fur.id);
    if (!days.length) return null;                                                          // holds none: the site says so
    if (typeof ctx.day !== "number") return refuse("It isn't a day of the game (622.1).", 409);
    if (!(days[0] + DAYS.from <= ctx.day)) return refuse("You can turn a fur into gold from the day after you got it (622.1).", 409);
    return null;
  },
  /** Using a fur gives 1 to 5 Gold Coins, by the rule's own draw. @rule 622.1 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "use_item") return [];
    const fur = furOf(ctx), gold = goldOf(ctx);
    if (!fur || !gold || action.entry !== fur.id) return [];
    const n = GOLD.min + Math.floor(ctx.rng() * (GOLD.max - GOLD.min + 1));
    return [effects.grant(actor.ref, gold.id, Math.min(GOLD.max, Math.max(GOLD.min, n)))];
  },
  /** At night, each living player who holds a fur as the night begins gets 10 points (622.3); then every fur whose 5th day after it was acquired has now ended, and which was not turned in, disappears with no gold, oldest first (622.1). @rule 622 */
  night(ctx: any) {
    const fur = furOf(ctx);
    if (!fur) return [];
    const pts = (ctx.players ?? [])
      .filter((p: any) => p.state === "living" && (p.items?.[fur.id] ?? 0) >= 1)
      .map((p: any) => effects.points(p.ref, HOLD_POINTS, "holding Charlie's Snowy Fur"));
    if (typeof ctx.day !== "number") return pts;
    return [...pts, ...(ctx.players ?? []).flatMap((p: any) => {
      const gone = daysOf(p, fur.id).filter((d) => ctx.day - d >= DAYS.by).length;
      return gone > 0 ? [effects.take(p.ref, fur.id, Math.min(gone, 20))] : [];
    })];
  },
});
