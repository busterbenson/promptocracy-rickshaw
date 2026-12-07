// Rule 405, The Day Info Card (commission W22). The card is part of the site, not the board (702.1): the feature Day Info Card (W22).
// The site draws it at the top left of the board for a logged-in player when this rule's sitePanels hook asks for it (405.1): the hook gives the
// card's content, the day's moon emoji (205.1, 405.2), the Era number (ctx.era, 402.1), the day number (203.1) and the rules active because of the
// moon (405.3), which the engine lists from every rule's moonCondition hook (info.moonRules). No rule makes the moon a condition yet, so that list
// is empty until one does; this rule adds none itself. While the Day Info Card (W22) is not in the catalog the rule does nothing (703.4).
import { defineRule, entryMadeBy } from "promptocracy/engine";

/** The mean lunar cycle in days and a known new moon (2000-01-06 18:14 UTC), as rule 205.1 counts them. @rule 205.1 */
const CYCLE_MS = 29.530588853 * 86_400_000;
/** @rule 205.1 */
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14);

/** The Day Info Card feature (W22), or null while it is not in the catalog (703.4). @rule 405.2 */
export function dayInfoCardFeature(ctx: { catalog: any[] }): any | null {
  return entryMadeBy(ctx.catalog, "W22", "feature") ?? null;
}

/** The local date and clock of an instant in a time zone (203.1). @rule 405.1 */
function localParts(t: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(t));
  /** @rule 405.1 */
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour") % 24, mi: get("minute"), s: get("second") };
}

/** The instant a local date's midnight falls in the time zone (203.1). @rule 405.1 */
function localMidnight(y: number, m: number, d: number, timeZone: string): number {
  /** @rule 405.1 */
  const offset = (t: number) => {
    const p = localParts(t, timeZone);
    return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(t / 1000) * 1000;
  };
  const guess = Date.UTC(y, m - 1, d);
  return guess - offset(guess - offset(guess));
}

/** Whether a new moon (phase 0) or full moon (phase 0.5) falls in [start, end). @rule 205.1 */
function eventIn(start: number, end: number, phase: number): boolean {
  const base = NEW_MOON_EPOCH + phase * CYCLE_MS;
  return base + Math.ceil((start - base) / CYCLE_MS) * CYCLE_MS < end;
}

/** The day's moon (205.1): full, new or neither, for the day of `now` in the game's time zone. @rule 405.1 */
export function moonOf(now: Date | string | number, timeZone: string): "full" | "new" | "neither" {
  const p = localParts(new Date(now).getTime(), timeZone);
  const start = localMidnight(p.y, p.m, p.d, timeZone);
  const next = new Date(Date.UTC(p.y, p.m - 1, p.d + 1));
  const end = localMidnight(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), timeZone);
  if (eventIn(start, end, 0.5)) return "full";
  if (eventIn(start, end, 0)) return "new";
  return "neither";
}

/** The card's moon emoji: 🌕 full, 🌑 new, 🌓 neither. @rule 405.2 */
export function moonEmoji(moon: "full" | "new" | "neither"): string {
  return moon === "full" ? "🌕" : moon === "new" ? "🌑" : "🌓";
}

/** What the card shows of the day, or null while the feature is not in the catalog (703.4). @rule 405.1 */
export function dayInfoCard(ctx: { catalog: any[]; day: number; now: Date | string | number; settings: Record<string, any> }):
  { moon: string; emoji: string; day: number } | null {
  if (!dayInfoCardFeature(ctx)) return null;
  const moon = moonOf(ctx.now, ctx.settings?.["game.timezone"] ?? "UTC");
  return { moon, emoji: moonEmoji(moon), day: ctx.day };
}

export default defineRule({
  rule: 405,
  /** A logged-in player sees the Day Info Card: the day's moon emoji, the Era number, the day number and the numbers of the rules the moon turns on today. @rule 405.1, 405.2, 405.3 */
  sitePanels(ctx: any, _viewer: any, info: any) {
    const card = dayInfoCard(ctx);
    const feature = dayInfoCardFeature(ctx);
    if (!card || !feature) return undefined;
    const rules = (info?.moonRules ?? []).filter((r: any) => r.active).map((r: any) => r.rule).slice(0, 20);
    return [{
      panel: "day-info-card" as const,
      entry: feature.id,
      emoji: card.emoji,
      era: Number.isInteger(ctx.era?.era) ? ctx.era.era : null,
      day: Number.isInteger(card.day) ? card.day : null,
      rules,
    }];
  },
});
