// Rule 534, Tiles score (commission W28). Each player has a tiles score: the number of charted tiles in their color (534.1), a tile
// being in a player's color when it is the colored Grass of that color (534.2, 532.2). This module counts it. Showing it on the
// player's card needs a power the engine doesn't have (no hook puts a number on a player's card), so nothing shows it yet (107.10),
// and the score changes nothing else: it is not points (401.1). While W28's entry is not in the catalog, every tiles score is 0 (703.4).
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** A player's tiles score: the charted tiles, on any level, that are the colored Grass of their color. @rule 534.1, 534.2 */
export function tilesScore(ctx: any, player: any): number {
  const colored = entryMadeBy(ctx.catalog ?? [], "W28", "tile");
  if (!colored || typeof player?.color !== "string") return 0;
  if (String(colored.name ?? "").trim().toLowerCase() !== `${player.color.trim().toLowerCase()} grass`) return 0;
  return (ctx.tiles?.list() ?? []).filter((t: any) => t.entry === colored.id).length;
}

export default defineRule({ rule: 534 });
