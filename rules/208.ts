// Rule 208, The Daily Gremlin (commission W19). The newsletter is part of the site, not the board (702.1): the feature The
// Daily Gremlin (W19). Gremlin writing a newsletter each morning and the site showing it at the top of the Summary tab wait
// for a power the game doesn't have yet: no hook or effect lets a rule have Gremlin write text or put it on the Summary tab.
// Until then the rule is in the rules and does nothing (107.10), so this module has no hooks; it only finds the feature
// (703.4) for the day the power comes.
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** The Daily Gremlin feature (W19), or null while it is not in the catalog (703.4). @rule 208.1 */
export function dailyGremlinFeature(ctx: { catalog: any[] }): any | null {
  return entryMadeBy(ctx.catalog, "W19", "feature") ?? null;
}

export default defineRule({ rule: 208 });
