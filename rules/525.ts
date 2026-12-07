// Rule 525, Flowers on avatars (P76): a living player who gives a Flower (W4) to a creature next to them (609.1) is drawn with that flower on their avatar until the
// next day. The board asks avatarMarks for every player each time it is read and draws what the rule answers as a badge on their avatar. Nothing is stored: the rule
// answers from ctx.today.gives, the day's record of every give, which is empty again when the next day begins, so "until the next day" is that record. The give itself
// (and that the creature is next to the giver) is rule 609's: a give to a creature on that list was one 609.1 allowed. While the Flower (W4) is not in the catalog the
// rule does nothing (703.4).
import { defineRule, entryMadeBy } from "promptocracy/engine";

export default defineRule({
  rule: 525,
  /** A living player who gave a Flower to a creature today is drawn with that Flower; everyone else is drawn as they were. @rule 525.1 */
  avatarMarks(ctx: any, player: any) {
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!flower || !player || player.state !== "living") return undefined;
    const gave = (ctx.today?.gives ?? []).some((g: any) => g.giver === player.ref && g.entry === flower.id && g.to?.creature !== undefined);
    return gave ? [flower.id] : undefined;
  },
});
