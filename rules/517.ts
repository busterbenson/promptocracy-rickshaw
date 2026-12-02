// Rule 517, The DIY Spellbook (W15). The book is the item W15 makes (517.2). At night, when no player or creature holds it, it goes to a
// living player picked at random; the player it first goes to is its first finder (517.1, 517.2). Naming the book and being safe from
// spells wait for powers the game doesn't have yet (107.10): this rule gives nothing for them. While the book is not in the catalog the
// rule does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The once key of the book's grant: it reaches each player at most once ever. @rule 517.2 */
export const ONCE_KEY = "w15-spellbook";

/** The DIY Spellbook, the item W15 made. @rule 517.2 */
const bookOf = (ctx: any) => entryMadeBy(ctx.catalog, "W15", "item");

/** Whether any player or creature holds the book. @rule 517.2 */
const held = (ctx: any, id: string) =>
  (ctx.players ?? []).some((p: any) => (p.items?.[id] ?? 0) > 0) ||
  (ctx.creatures ?? []).some((c: any) => (c.items?.[id] ?? 0) > 0);

export default defineRule({
  rule: 517,
  /** The book goes to a random living player, on a night when nobody holds it. @rule 517.1, 517.2 */
  night(ctx: any) {
    const book = bookOf(ctx);
    if (!book || held(ctx, book.id)) return [];
    const living = (ctx.players ?? []).filter((p: any) => p.state === "living");
    if (!living.length) return [];
    const finder = living[Math.floor(ctx.rng() * living.length)];
    return [effects.grant(finder.ref, book.id, 1, { once: ONCE_KEY })];
  },
});
