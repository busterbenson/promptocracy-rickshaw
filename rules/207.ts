// Rule 207, Notes and Comments (commission W12). Notes and the comments under them are part of the site, not the board
// (702.1): the feature Notes and Comments (W12). Rule code has no hook or effect for posting or reading notes yet, so this
// part waits for the site to have that power (107.10): the module only finds the feature's entry, and changes nothing in play.
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** The Notes and Comments feature (W12), or null while it is not in the catalog (703.4). @rule 207.1 */
export function notesFeature(ctx: { catalog: any[] }): any | null {
  return entryMadeBy(ctx.catalog, "W12", "feature") ?? null;
}

export default defineRule({ rule: 207 });
