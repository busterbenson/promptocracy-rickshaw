// Rule 611, Neutral creatures appear (P47). Each night (the end of the day), one neutral creature entry of the catalog, picked at random
// (602.1: a creature with no temper is neutral), appears on a random charted tile that no piece, creature or structure is on (611.1, 611.2).
// It acts after rule 602 (602.6), so it sees the hostile creature that rule placed tonight. With no neutral entry or no free tile, nothing appears.
// Then (611.5, P63) each neutral creature on the board but Pancake, the one that just appeared included, takes 1 step to a random free
// neighbouring charted tile, one at a time in the order they appeared; it works on a copy of the board, so a later step sees an earlier one.
import { attr, defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** A neutral creature already on the board isn't picked again while it's there (611.4). @rule 611.4 */
const onBoard = (ctx: any, id: string): boolean => (ctx.creatures ?? []).some((c: any) => c.entry === id);

/** Entries that are never picked: Pancake asleep is only a drawing of Pancake (607.1), and the Mole comes only as 612 says (612.2). @rule 611.3 */
const notPicked = (ctx: any): Set<string> => {
  const asleep = entryMadeBy(ctx.catalog, "W2", "creature", "pancake asleep");
  const mole = entryMadeBy(ctx.catalog, "W14", "creature");
  const out = new Set<string>();
  if (asleep && String(asleep.name ?? "").toLowerCase() === "pancake asleep") out.add(asleep.id);
  if (mole) out.add(mole.id);
  return out;
};

/** Pancake (606.1) doesn't wander: her entries (her awake one and her sleeping drawing, 607.1) are the creature entries W2 makes. @rule 611.5 */
const pancake = (ctx: any): Set<string> =>
  new Set(ctx.catalog.filter((e: any) => e.kind === "creature" && e.madeBy === "W2").map((e: any) => e.id));

/** The 8 directions of a step, diagonals included (602.2). @rule 611.5 */
const DIRS: Array<[number, number]> = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

export default defineRule({
  rule: 611,
  /** @rule 611.1, 611.2, 611.3, 611.4, 611.5 */
  night(ctx) {
    const out: any[] = [];
    /** A creature entry whose temper is not hostile is neutral. @rule 602.1 */
    const neutral = (e: any) => !!e && e.kind === "creature" && attr(e, "temper") !== "hostile";
    const creatures = ctx.creatures.map((c: any) => ({ ...c }));
    /** A tile no piece, creature or structure is on. @rule 611.2 */
    const free = (t: Pos) =>
      !ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !creatures.some((c: any) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);

    // 611.1: one neutral creature appears
    const entries = ctx.catalog.filter((e: any) => neutral(e) && !notPicked(ctx).has(e.id) && !onBoard(ctx, e.id));
    if (entries.length) {
      const tiles = (ctx.tiles.list() as Pos[]).filter(free);
      if (tiles.length) {   // no tile qualifies: none appears (611.1)
        const entry = entries[Math.floor(ctx.rng() * entries.length)];
        const t = tiles[Math.floor(ctx.rng() * tiles.length)];
        out.push(effects.appear(entry.id, { x: t.x, y: t.y, z: t.z }));
        creatures.push({ id: ctx.nextCreatureId, entry: entry.id, x: t.x, y: t.y, z: t.z, hearts: null, resting: false });
      }
    }

    // 611.5: each neutral creature but Pancake takes 1 step in a random direction onto an unoccupied charted tile, in the order they appeared
    const skip = pancake(ctx);
    for (const c of creatures) {
      if (skip.has(c.entry) || !neutral(ctx.catalog.find((e: any) => e.id === c.entry))) continue;
      const options = DIRS.map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy, z: c.z })).filter((t) => ctx.tiles.has(t.x, t.y, t.z) && free(t));
      if (!options.length) continue;   // no such tile: it stays where it is
      const to = options[Math.floor(ctx.rng() * options.length)];
      out.push(effects.step(c.id, to));
      c.x = to.x; c.y = to.y; c.z = to.z;
    }
    return out;
  },
});
