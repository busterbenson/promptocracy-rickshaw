// Rule 614, Mole Holes close (W14). When an Era ends (402.3), both Mole Holes close and leave the board (614.1). The night tells its rules the Era that ended
// tonight (ctx.eraEnded, set by the step that applies 402.3 before any night rule acts, 107.10); this rule then removes each Mole Hole (the structure W14
// makes) with the remove effect. On a night no Era ended it does nothing. While the Mole Hole is not in the catalog it does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

export default defineRule({
  rule: 614,
  /** Both Mole Holes close the night an Era ends. @rule 614.1 */
  night(ctx) {
    if (!ctx.eraEnded) return [];
    const hole = entryMadeBy(ctx.catalog, "W14", "structure");
    if (!hole) return [];
    return (ctx.structures ?? []).filter((s: any) => s.entry === hole.id).map((s: any) => effects.remove({ structure: s.id }));
  },
});
