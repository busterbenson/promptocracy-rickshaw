// Rule 533, Grass takes your color (commission W28). At night, a Grass tile (T1) or colored Grass tile a player's piece left that day
// becomes the colored Grass of that player's color (533.1). This module works out which tiles that is (533.2, from ctx.leftToday,
// which holds the day that just ended at night), but it changes no tile: the engine keeps a tile's entry only when the tile is
// newly charted, and no effect changes the entry of a tile that is already charted. So the night does nothing here until the engine
// can change a charted tile's entry (107.10). Imports only the engine (rules can't import each other), so the Grass test of 532 is
// repeated here.
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** Whether a tile entry is Grass (T1) or the colored Grass W28 makes. @rule 533.1 */
function grassOrColored(catalog: any[], entryId: unknown): boolean {
  if (entryId === "T1") return true;
  const colored = entryMadeBy(catalog ?? [], "W28", "tile");
  return !!colored && colored.id === entryId;
}

/** The colored Grass of a color, by name ("Red Grass" for red), or null. @rule 533.2 */
function coloredFor(catalog: any[], color: unknown): string | null {
  const colored = entryMadeBy(catalog ?? [], "W28", "tile");
  if (!colored || typeof color !== "string") return null;
  return String(colored.name ?? "").trim().toLowerCase() === `${color.trim().toLowerCase()} grass` ? colored.id : null;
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

export default defineRule({ rule: 533 });
