// Rule 207, Notes and Comments (commission W12). Notes and the comments under them are part of the site, not the board
// (702.1): the feature Notes and Comments (W12). The site stores and shows the posts (platform capability `notes`, #189);
// this module answers the postNote hook, which is what turns the Notes page on for this game, and only while the
// feature is in the catalog (703.4). Players and Chalant post today; Gremlin's posting waits for the site to have that
// power (107.10), and this rule needs no change when it does.
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** The Notes and Comments feature (W12), or null while it is not in the catalog (703.4). @rule 207.1 */
export function notesFeature(ctx: { catalog: any[] }): any | null {
  return entryMadeBy(ctx.catalog, "W12", "feature") ?? null;
}

export default defineRule({
  rule: 207,
  /** Every player may leave a note or a comment while the feature is in the catalog; without it the rule says nothing. @rule 207.1 */
  postNote: (ctx: { catalog: any[] }) => (notesFeature(ctx) ? null : undefined),
});
