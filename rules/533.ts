// Rule 533, Grass takes your color (commission W28). At night, a Grass tile (T1) or colored Grass tile a player's piece left that day
// becomes the colored Grass of that player's color (533.1). This module works out which tiles that is (533.2, from ctx.leftToday,
// which holds the day that just ended at night) and the night hook gives each one its colored Grass with the engine's `retile` effect
// (the tile keeps its hills and anything standing on it; a tile already of that color changes nothing). Imports only the engine
// (rules can't import each other), so the Grass test of 532 is repeated here.
import { defineRule, effects } from "promptocracy/engine";

/** The colored Grass entries W28 makes, one per color (532.2): a tile entry W28 makes whose name is a color followed by "Grass". @rule 532.2 */
function coloredEntries(catalog: any[]): any[] {
  return (catalog ?? []).filter((e: any) => e && e.madeBy === "W28" && e.kind === "tile" && /\S\s+grass$/i.test(String(e.name ?? "").trim()));
}

/** Whether a tile entry is Grass (T1) or any colored Grass. @rule 533.1 */
function grassOrColored(catalog: any[], entryId: unknown): boolean {
  return entryId === "T1" || coloredEntries(catalog).some((e) => e.id === entryId);
}

/** The colored Grass of a color, found among all the colored Grass entries by its name ("Teal Grass" for teal), or null. @rule 533.2 */
function coloredFor(catalog: any[], color: unknown): string | null {
  if (typeof color !== "string") return null;
  const name = `${color.trim().toLowerCase()} grass`;
  return coloredEntries(catalog).find((e) => String(e.name ?? "").trim().toLowerCase() === name)?.id ?? null;
}

/**
 * The tiles the night would color: each Grass or colored Grass tile a player's piece left by its own move that day, with the
 * colored Grass of the last player to leave it; a player whose color has none colors nothing. @rule 533.1, 533.2
 */
export function tilesToColor(ctx: any): { x: number; y: number; z: number; entry: string }[] {
  const out = new Map<string, { x: number; y: number; z: number; entry: string }>();
  for (const left of ctx.leftToday ?? []) {
    const player = (ctx.players ?? []).find((p: any) => p.ref === left.player);
    const entry = coloredFor(ctx.catalog, player?.color);
    if (!entry) continue;
    const tile = ctx.tiles?.has(left.x, left.y, left.z) ? ctx.tiles.get(left.x, left.y, left.z) : null;
    if (!tile || !grassOrColored(ctx.catalog, tile.entry)) continue;
    out.set(`${left.x},${left.y},${left.z}`, { x: left.x, y: left.y, z: left.z, entry });
  }
  return [...out.values()];
}

export default defineRule({
  rule: 533,
  /** At night each tile a player left that day becomes that player's colored Grass; a tile that already is that Grass is left alone. @rule 533.1 */
  night(ctx) {
    return tilesToColor(ctx)
      .filter((t) => ctx.tiles.get(t.x, t.y, t.z)?.entry !== t.entry)
      .map((t) => effects.retile({ x: t.x, y: t.y, z: t.z }, t.entry));
  },
});
