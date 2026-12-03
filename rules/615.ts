// Rule 615, Mole Hole refuge (P53). A Mole Hole (the structure W14 makes) is a refuge: a living player standing on one can't be bitten by a hostile
// creature (608.1). A creature's bite asks first (ctx.mayBite, 602.5); this rule answers it. While the Mole Hole is not in the catalog the rule does nothing (703.4).
import { attr, defineRule, entryMadeBy, refuse, structureAt } from "promptocracy/engine";

export default defineRule({
  rule: 615,
  /** A living player on a Mole Hole can't be bitten by a hostile creature. @rule 615.1 */
  biteAllowed(ctx, creature, player) {
    if (player.state !== "living" || attr(ctx.catalog.find((e) => e.id === creature.entry), "temper") !== "hostile") return null;
    const hole = entryMadeBy(ctx.catalog, "W14", "structure");
    if (!hole) return null;
    const s = structureAt(ctx, player.x, player.y, player.z);
    return s && s.entry === hole.id ? refuse("A living player on a Mole Hole can't be bitten by a hostile creature (615.1).") : null;
  },
});
