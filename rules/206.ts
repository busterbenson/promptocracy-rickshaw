// Rule 206, Daily Flowers (P27). At the start of each day each living player gets 1 Flower (W4) (206.1). The start of a day is the first thing
// the night does: the Flowers go to the players living when the night begins, and they hold them when the next day begins (206.2).
// The Flower is found by the commission that makes it; while it isn't in the catalog the rule has nothing to act on (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

export default defineRule({
  rule: 206,
  /** @rule 206.1, 206.2 */
  night(ctx) {
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!flower) return [];
    return ctx.players.filter((p) => p.state === "living").map((p) => effects.grant(p.ref, flower.id));
  },
});
