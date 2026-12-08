// Rule 532, Colored Grass (commission W28). A colored Grass tile is a Grass tile (T1) in every way (532.1). The colored Grass tile is
// the tile entry W28 makes, Red Grass (T5), and the one of a player's color is the one whose name is that color followed by "Grass"
// (532.2). This module says which tiles are Grass and which colored Grass belongs to a color. The older rules that name Grass (T1),
// such as 523, 524 and 527, check T1 in their own code, which tonight's build may not change: they treat colored Grass as Grass once
// their code is updated on a later night (107.10). While W28's entry is not in the catalog, nothing is colored Grass (703.4).
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** The name every colored Grass ends with. @rule 532.2 */
const SUFFIX = " grass";

/** The colored Grass tile entry W28 makes, or null while it is not in the catalog. @rule 532.2 */
export function coloredGrassEntry(catalog: any[]): any | null {
  return entryMadeBy(catalog ?? [], "W28", "tile") ?? null;
}

/** The color a colored Grass entry is, from its name ("Red Grass" is red), or null. @rule 532.2 */
export function colorOfEntry(entry: any): string | null {
  const name = String(entry?.name ?? "").trim().toLowerCase();
  if (!name.endsWith(SUFFIX)) return null;
  const color = name.slice(0, -SUFFIX.length).trim();
  return color || null;
}

/** The id of the colored Grass of a player's color, or null when the catalog has none. @rule 532.2 */
export function coloredGrassFor(catalog: any[], color: unknown): string | null {
  const entry = coloredGrassEntry(catalog);
  if (!entry || typeof color !== "string") return null;
  return colorOfEntry(entry) === color.trim().toLowerCase() ? entry.id : null;
}

/** Whether a tile entry is Grass: Grass (T1) or a colored Grass tile. @rule 532.1 */
export function isGrass(catalog: any[], entryId: unknown): boolean {
  if (typeof entryId !== "string") return false;
  if (entryId === "T1") return true;
  return coloredGrassEntry(catalog)?.id === entryId;
}

export default defineRule({ rule: 532 });
