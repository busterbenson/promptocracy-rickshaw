// Rule 209, The Inventory Bar (commission W20). The bar is part of the site, not the board (702.1): the feature Inventory Bar (W20).
// Drawing it below the board, scrolling it sideways, keeping each player's drag order and offering the action and target picker
// are the site's work, and the engine has no hook a rule can answer to turn such a bar on (107.10: that part is in the rules and
// waits for the power). What a rule's code can say today is here: whether the feature is in the catalog (209.2, 703.4) and which
// items a player holds (512.2), the row the bar shows. The actions and targets an item allows are already answered by the rules
// that let it be given or used (giveItem, giveCreature, useItem), which 209.3 points the picker to; this module adds no hook.
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** The Inventory Bar feature (W20), or null while it is not in the catalog (703.4). @rule 209.2 */
export function inventoryBarFeature(ctx: { catalog: any[] }): any | null {
  return entryMadeBy(ctx.catalog, "W20", "feature") ?? null;
}

/** The items a player holds (512.2), as the bar's row shows them: each held catalog item and how many, while the feature is in the catalog. @rule 209.1 */
export function barItems(ctx: { catalog: any[]; players?: any[] }, ref: string): { entry: string; count: number }[] {
  if (!inventoryBarFeature(ctx)) return [];
  const p = (ctx.players ?? []).find((x: any) => x.ref === ref);
  const items: Record<string, number> = p?.items ?? {};
  const known = new Set((ctx.catalog ?? []).filter((e: any) => e.kind === "item").map((e: any) => e.id));
  return Object.entries(items)
    .filter(([id, n]) => known.has(id) && typeof n === "number" && n > 0)
    .map(([entry, count]) => ({ entry, count }));
}

export default defineRule({ rule: 209 });
