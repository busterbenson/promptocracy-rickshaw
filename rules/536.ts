// Rule 536, Seasons (P138). Each Era has a season, drawn from the day number the Era started on (536.1, 402.1), so the same Era
// always has the same one. This module works it out. Drawing the board in the look of the season needs a power the engine doesn't
// have (no hook changes how the whole board looks), so nothing draws it yet (107.10), and the season changes no points.
// Rule 511 prevails (536.2): the Flower of 511.1 still appears every day, and no other rule puts a Flower (W4) on the board,
// so this rule takes nothing away from the board.
import { defineRule } from "promptocracy/engine";

/** The four seasons, in the order the draw picks from. @rule 536.1 */
export const SEASONS = ["spring", "summer", "fall", "winter"] as const;

/** The season of the Era that started on this day: drawn at random from the day number alone, so it is the same every day of that Era. @rule 536.1 */
export function seasonOf(startedDay: number): (typeof SEASONS)[number] {
  let h = (Math.floor(Number(startedDay) || 0) ^ 0x5bd1e995) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d) >>> 0;
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39) >>> 0;
  h = (h ^ (h >>> 15)) >>> 0;
  return SEASONS[h % 4];
}

/** The season of the Era being played now, or null before day 1. @rule 536.1 */
export function currentSeason(ctx: any): (typeof SEASONS)[number] | null {
  const era = ctx?.era;
  if (!era || typeof era.startedDay !== "number") return null;
  return seasonOf(era.startedDay);
}

export default defineRule({ rule: 536 });
