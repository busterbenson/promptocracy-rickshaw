// Rule 602, Hostile creatures. `night` runs every night: a hostile creature may appear (602.3), then each
// hostile creature that isn't resting steps toward the nearest living player (602.4), then bites every living player next to it and rests (602.5).
// It works on a copy of the board, so a later step sees what an earlier one did.
// 602.5's exception (Buster on P82): on the night that ends a full-moon day (205.1), the heal of 601.5 comes here, after the last bite. Night rules act
// lowest number first (602.6), so a heal in rule 601 came BEFORE these bites and healed nobody who was not already hurt; the heal moved into this
// rule's turn so it really comes "after the creatures have bitten". Rule 601 keeps the moon as its Day Info Card condition (405.3).
import { attr, chartedAround, defineRule, effects } from "promptocracy/engine";

/** The attribute this rule defines (703.1): a creature's temper. A creature with none is neutral (602.1). */
export const attributes = [
  { key: "temper", type: "choice", choices: ["hostile", "neutral"], kinds: ["creature"], missing: "Neutral", meaning: "Hostile creatures hunt living players. Neutral ones don't hunt or bite." },
];

type Pos = { x: number; y: number; z: number };
/** @rule 602.2 */
const dist = (a: Pos, b: Pos) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); // steps, diagonals included (602.2)

export default defineRule({
  rule: 602,
  /** A hostile creature that is built is not placed by 701.5: 602.3 says where hostile ones appear. @rule 701.5 */
  placement(ctx, entry) {
    return entry.kind === "creature" && attr(entry, "temper") === "hostile" ? null : undefined;
  },
  /** @rule 602.3, 602.4, 602.5, 602.7, 601.5, 526.3 */
  night(ctx) {
    const out: any[] = [];
    /** @rule 602.1 */
    const hostile = (entry: string) => attr(ctx.catalog.find((e) => e.id === entry), "temper") === "hostile";
    const living = ctx.players.filter((p) => p.state === "living");
    let creatures = ctx.creatures.map((c) => ({ ...c }));
    /** @rule 602.2 */
    const occupied = (t: Pos) => ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) || creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z);
    // 602.3: every night, one hostile entry, at random, on a random charted unoccupied tile at least appear_steps from every living player
    {
      const entries = ctx.catalog.filter((e) => e.kind === "creature" && hostile(e.id));
      const far = ctx.settings["creatures.appear_steps"];
      const tiles = ctx.tiles.list().filter((t) => t.z === 0 && !occupied(t) && living.every((p) => p.z !== t.z || dist(p, t) >= far));
      if (entries.length && tiles.length) {
        const entry = entries[Math.floor(ctx.rng() * entries.length)];
        const tile = tiles[Math.floor(ctx.rng() * tiles.length)];
        out.push(effects.appear(entry.id, tile));
        creatures.push({ id: ctx.nextCreatureId, entry: entry.id, x: tile.x, y: tile.y, z: tile.z, hearts: null, resting: false });
      }
    }
    /** @rule 602.4 */
    const mobile = () => creatures.filter((c) => hostile(c.entry) && !c.resting); // already in the order they appeared
    // 602.4: one step closer to the nearest living player, onto an unoccupied charted tile a rule doesn't refuse it (526.1; asked first because the bite below is planned from the tile it takes); none if already next to one or boxed in
    for (const c of mobile()) {
      if (!living.length || living.some((p) => p.z === c.z && dist(p, c) <= 1)) continue;
      const here = Math.min(...living.filter((p) => p.z === c.z).map((p) => dist(p, c)));
      if (!Number.isFinite(here)) continue;
      const options = chartedAround(c.x, c.y, 1)
        .map(([tx, ty]) => ({ x: tx, y: ty, z: c.z }))
        .filter((t) => (t.x !== c.x || t.y !== c.y) && ctx.tiles.has(t.x, t.y, t.z) && !occupied(t) && ctx.mayStep(c, t) && Math.min(...living.filter((p) => p.z === t.z).map((p) => dist(p, t))) < here);
      if (!options.length) continue;
      const best = Math.min(...options.map((t) => Math.min(...living.filter((p) => p.z === t.z).map((p) => dist(p, t)))));
      const ties = options.filter((t) => Math.min(...living.filter((p) => p.z === t.z).map((p) => dist(p, t))) === best);
      const to = ties[Math.floor(ctx.rng() * ties.length)];
      out.push(effects.step(c.id, to));
      c.x = to.x; c.y = to.y; c.z = to.z;
    }
    // 602.5: bite every living player next to it, then rest the next night. Hearts and deaths are tracked as the bites go, so a player an earlier creature
    // just killed is not bitten again, and a creature that bit nobody does not rest.
    const left = new Map(living.map((p) => [p.ref, p.hearts]));
    for (const c of mobile()) {
      // 602.7 (P97): a living player with only 1 heart left (counted as the bites go) is not bitten: more than 1 heart is needed
      const next = living.filter((p) => (left.get(p.ref) ?? 0) > 1 && p.z === c.z && dist(p, c) <= 1 && ctx.mayBite(c, p));   // a player some rule protects from its bite is not bitten (602.5)
      if (!next.length) continue;
      for (const p of next) {
        out.push(effects.bite({ player: p.ref }, ctx.settings["creatures.bite"]));
        left.set(p.ref, (left.get(p.ref) ?? 0) - ctx.settings["creatures.bite"]);
      }
      out.push(effects.rest(c.id));
    }
    // 602.5's exception, 601.5: on the night that ends a full-moon day, after the last bite, every living player (one a bite just killed is no longer living) gets
    // 1 heart back; the engine stops it at the most they can have (601.1). The day the night ends is the day of the time 12 hours before the night runs.
    if (moonOf(new Date(ctx.now as any).getTime() - 12 * 3_600_000, ctx.settings["game.timezone"] ?? "UTC") === "full") {
      for (const p of living) out.push(effects.heal(p.ref, 1));
    }
    return out;
  },
});

// The moon, as rule 205.1 counts it (a copy of rule 205's and 601's, as rules import only the engine; rules/602.test.ts holds this one to 601's).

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
