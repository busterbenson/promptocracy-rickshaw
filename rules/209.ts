// Rule 209, The Inventory Bar (commission W20). The bar is part of the site, not the board (702.1): the feature Inventory Bar (W20).
// The site draws it below the board for a logged-in player when this rule's sitePanels hook asks for it (209.1, 209.2): the panel needs no data,
// because the bar is the items the player holds (512.2), which the site reads itself. The site also scrolls the row sideways, keeps each player's
// drag order, and offers the action and target picker; the picker asks the rules that let an item be given or used (giveItem, giveCreature,
// useItem) before it offers a target (209.3), so this module adds no hook for those. While the Inventory Bar (W20) is not in the catalog the
// rule does nothing (703.4).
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

export default defineRule({
  rule: 209,
  /** A logged-in player sees the Inventory Bar below the board, while the feature is in the catalog (209.1, 209.2). @rule 209.1, 209.2 */
  sitePanels(ctx: any) {
    const feature = inventoryBarFeature(ctx);
    if (!feature) return undefined;
    return [{ panel: "inventory-bar" as const, entry: feature.id }];
  },
});
