// Rule 208, The Daily Gremlin (commission W19). Each night, while the feature The Daily Gremlin (W19) is in the catalog (703.4), the
// night hook asks the site for the next day's newsletter under the feature's name (the platform's `newsletter` effect). The site
// has Gremlin write it once the night has been processed and the day has opened (107.1), from what History shows (104.4) and the
// earlier issues (208.3), and shows it at the top of the Summary tab. The issue is text on the site, not the board (702.1): the
// hook changes nothing on the board and adds no History line. A day whose issue can't be written has none (208.4).
// 208.5 (how the issue names things and what story it tells) is dormant: the newsletter effect takes only the feature's id,
// and no engine power lets a rule steer what Gremlin writes, so the hook asks for the same plain issue as before.
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The Daily Gremlin feature (W19), or null while it is not in the catalog (703.4). @rule 208.1 */
export function dailyGremlinFeature(ctx: { catalog: any[] }): any | null {
  return entryMadeBy(ctx.catalog, "W19", "feature") ?? null;
}

export default defineRule({
  rule: 208,
  /** One issue a night, for the day the night opens. @rule 208.1 */
  night(ctx) {
    const f = dailyGremlinFeature(ctx);
    return f ? [effects.newsletter(f.id)] : [];
  },
});
