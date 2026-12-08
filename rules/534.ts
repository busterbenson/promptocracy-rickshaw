// Rule 534, Tiles score (commission W28). Each player has a tiles score: the number of charted tiles in their color (534.1), a tile
// being in a player's color when it is the colored Grass of that color (534.2, 532.2). This module counts it. Showing it on the
// player's card needs a power the engine doesn't have (no hook puts a number on a player's card), so nothing shows it yet (107.10),
// and the score changes nothing else: it is not points (401.1). While no W28 entry is in the catalog, every tiles score is 0 (703.4).
import { defineRule } from "promptocracy/engine";

/** A player's tiles score: the charted tiles, on any level, that are the colored Grass of their color, found among all the colored Grass entries by name. @rule 534.1, 534.2 */
export function tilesScore(ctx: any, player: any): number {
  if (typeof player?.color !== "string") return 0;
  const name = `${player.color.trim().toLowerCase()} grass`;
  const colored = (ctx.catalog ?? []).find((e: any) => e && e.madeBy === "W28" && e.kind === "tile" && String(e.name ?? "").trim().toLowerCase() === name);
  if (!colored) return 0;
  return (ctx.tiles?.list() ?? []).filter((t: any) => t.entry === colored.id).length;
}

export default defineRule({ rule: 534 });
