// Rule 518, Spells (W15). A living player holding the Spellbook writes a spell (a name, its words and one effect from a fixed menu), and at night it is cast: the book passes to a random living
// player other than its writer and its first finder, who gets the spell's effect for a day (518.1, 518.2, 518.3, 518.4). The site stores the spell and the book's passing; this rule says who may write,
// whom a spell lands on, and what each effect does. The spell's words are never read here (they are History only). While the book is not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, refuse } from "promptocracy/engine";

/** The DIY Spellbook, the item W15 made. @rule 518.1 */
const bookOf = (ctx: any) => entryMadeBy(ctx.catalog, "W15", "item");

/** The spell of this effect that is on `ref` today (cast last night), or undefined. @rule 518.3 */
const under = (ctx: any, ref: string, effect: string) => (ctx.spells?.active ?? []).find((s: any) => s.target === ref && s.effect === effect);

export default defineRule({
  rule: 518,
  /** Only a living player holding the book writes a spell (the site allows one waiting spell each). Nothing to say about other items. @rule 518.1, 518.2 */
  writeSpell(ctx: any, writer: any, entry: string) {
    const book = bookOf(ctx);
    if (!book || entry !== book.id) return undefined;
    const me = ctx.players.find((p: any) => p.ref === writer.ref);
    return me && me.state === "living" && (me.items?.[book.id] ?? 0) >= 1 ? null : refuse("Only a living player holding the DIY Spellbook writes a spell (518.1).", 403);
  },
  /** A player under a "safe from bites" spell can't be bitten by a creature. @rule 518.2 */
  biteAllowed(ctx: any, _creature: any, player: any) {
    return under(ctx, player.ref, "bite_safe") ? refuse("A spell keeps this player safe from creature bites (518.2).") : null;
  },
  /** A player under a "can't give" spell gives nothing, whatever the item. Nothing to say otherwise. @rule 518.2 */
  giveItem(ctx: any, giver: any, _target: string, _entry: string) {
    return under(ctx, giver.ref, "no_give") ? refuse("A spell stops you giving items today (518.2).", 409) : undefined;
  },
  /** The same spell stops gifts to creatures too: "can't give items" means any item, to anyone (a Flower to a creature, 609). Nothing to say otherwise. @rule 518.2 */
  giveCreature(ctx: any, giver: any, _creature: any, _entry: string) {
    return under(ctx, giver.ref, "no_give") ? refuse("A spell stops you giving items today (518.2).", 409) : undefined;
  },
  /**
   * Each written spell is cast: the book passes from its writer to a random living player other than the writer and the first finder, the spell lands on them, and +1 point, -1 point and
   * 1 heart back are given at once (the other effects are carried out by the rules they touch: 504, this rule's biteAllowed, giveItem and giveCreature). With nobody to pass to, the spell lands on no one
   * and the book stays. @rule 518.1, 518.2, 518.3
   */
  night(ctx: any) {
    const book = bookOf(ctx);
    if (!book) return [];
    const out: any[] = [];
    const first = ctx.firstFinders?.[book.id];
    for (const s of (ctx.spells?.written ?? []).filter((x: any) => x.entry === book.id)) {
      const writer = ctx.players.find((p: any) => p.ref === s.caster);
      if (!writer || writer.state !== "living" || (writer.items?.[book.id] ?? 0) < 1) continue;   // the writer no longer holds it or has died: the spell waits, or is settled below if the book is stuck with a dead holder
      const pool = ctx.players.filter((p: any) => p.state === "living" && p.ref !== s.caster && p.ref !== first);
      if (!pool.length) { out.push(effects.castSpell(s.id, null)); continue; }
      const to = pool[Math.floor(ctx.rng() * pool.length)].ref;
      out.push(effects.moveItem(book.id, s.caster, to), effects.castSpell(s.id, to));
      if (s.effect === "points_up") out.push(effects.points(to, 1, "the DIY Spellbook's spell"));
      else if (s.effect === "points_down") out.push(effects.points(to, -1, "the DIY Spellbook's spell"));
      else if (s.effect === "heal") out.push(effects.heal(to, 1));
    }
    // A book held by a player who has died is not stuck: it passes like any other pass, carrying no spell (a spell its dead holder had written but not cast lands on no one). @rule 518.4
    for (const dead of ctx.players.filter((p: any) => p.state === "dead" && (p.items?.[book.id] ?? 0) >= 1)) {
      for (const s of (ctx.spells?.written ?? []).filter((x: any) => x.entry === book.id && x.caster === dead.ref)) out.push(effects.castSpell(s.id, null));
      const pool = ctx.players.filter((p: any) => p.state === "living" && p.ref !== first);
      if (pool.length) out.push(effects.moveItem(book.id, dead.ref, pool[Math.floor(ctx.rng() * pool.length)].ref));
    }
    return out;
  },
});
