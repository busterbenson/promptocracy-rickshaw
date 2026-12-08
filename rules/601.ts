// Rule 601, Hearts: a creature's hearts are catalog data (601.2); a player's hearts start at hearts.start (601.1, the site sets them at join).
// Reaching 0 is dying (601.3, applied by the engine's night board with rule 603). This module defines the attribute.
// 601.4 (P34): a living player who picks up a Flower (W4) from a tile (511.3) gets 1 heart back, up to the most they can have (601.1).
// It happens on the same move rule 511 hands out the Flower on (511.3): the heal effect gives the heart back after the move, never above hearts.start and never to a player who is not living.
// 601.5 (P82): on the night that ends a full-moon day (205.1), every living player gets 1 heart back. The night reads that day as the one 12 hours
// before it runs. Its "after the creatures have bitten (602.5)" is dormant: night rules act lowest number first (602.6), so 601 heals before 602 bites.
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

/** The attribute this rule defines (703.1): a creature's hearts. A creature with none can't lose any (601.2). */
export const attributes = [
  { key: "hearts", type: "number", whole: true, min: 0, kinds: ["creature"], missing: "Can't be hurt", meaning: "How many hearts the creature has. At 0 it dies (601.3)." },
];

export default defineRule({
  rule: 601,
  /**
   * A living player who picks up a Flower (W4) from a tile gets 1 heart back; the engine stops it at the most they can have (601.1). That is a move onto the
   * Flower lying on the board (P33's structure, 511.2-511.3), or onto the Golden Flower (P43's, 516.4) on a day they have not yet picked a Flower: the same
   * once-a-day test 516.4 uses, so a second visit that gives no Flower heals nothing. While the Flower item is missing from the catalog nothing happens (703.4). @rule 601.4
   */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const flower = entryMadeBy(ctx.catalog, "W4", "item");
    if (!flower) return [];
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const s = structureAt(ctx, action.to.x, action.to.y, action.to.z);
    if (!s) return [];
    const lying = entryMadeBy(ctx.catalog, "P33", "structure"), golden = entryMadeBy(ctx.catalog, "P43", "structure");
    if (lying && s.entry === lying.id) return [effects.heal(me.ref, 1)];
    const pickedToday = (ctx.today?.pickups ?? []).some((k: any) => k.player === me.ref && k.entry === flower.id);
    if (golden && s.entry === golden.id && !pickedToday) return [effects.heal(me.ref, 1)];
    return [];
  },
  /**
   * On the night that ends a full-moon day (205.1), every living player gets 1 heart back; the engine stops it at the most they can have (601.1).
   * The day the night ends is the day of the time 12 hours before the night runs. Night rules act lowest number first (602.6), so this heal comes
   * before rule 602's bites: acting after them waits for a power the engine does not have yet (dormant). @rule 601.5
   */
  night(ctx) {
    const when = new Date(ctx.now as any).getTime() - 12 * 3_600_000;
    if (moonOf(when, ctx.settings["game.timezone"] ?? "UTC") !== "full") return [];
    return ctx.players.filter((p) => p.state === "living").map((p) => effects.heal(p.ref, 1));
  },
  /** Rule 601.5 makes the full moon a condition: true on a full-moon day (its night heals), false otherwise (405.3). @rule 601.5 */
  moonCondition(ctx: any) {
    return moonOf(ctx.now, ctx.settings?.["game.timezone"] ?? "UTC") === "full";
  },
});

/** The mean lunar cycle in ms and a known new moon (2000-01-06 18:14 UTC), as rule 205.1 counts them. @rule 205.1 */
const CYCLE_MS = 29.530588853 * 86_400_000;
/** @rule 205.1 */
const NEW_MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14);

/** The local date and clock of an instant in a time zone (203.1). @rule 205.1 */
function localParts(t: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(t));
  /** @rule 205.1 */
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour") % 24, mi: get("minute"), s: get("second") };
}

/** The instant a local date's midnight falls in the time zone (203.1). @rule 205.1 */
function localMidnight(y: number, m: number, d: number, timeZone: string): number {
  /** @rule 205.1 */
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

/** The moon of the day that contains `now` in the time zone: full, new or neither (205.1). @rule 205.1 */
export function moonOf(now: Date | string | number, timeZone: string): "full" | "new" | "neither" {
  const p = localParts(new Date(now).getTime(), timeZone);
  const start = localMidnight(p.y, p.m, p.d, timeZone);
  const next = new Date(Date.UTC(p.y, p.m - 1, p.d + 1));
  const end = localMidnight(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate(), timeZone);
  if (eventIn(start, end, 0.5)) return "full";
  if (eventIn(start, end, 0)) return "new";
  return "neither";
}
