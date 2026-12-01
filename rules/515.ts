// Rule 515, Rainbow days (P42). Each night this rule first ends the rainbow day that is ending: each living player standing on a Rainbow
// gets 5 points, and the Rainbow leaves the board (515.1, 515.3). Then it rolls a 1 in 7 chance for the day that follows; on a rainbow day the
// Rainbow appears on a random charted tile no piece, creature or structure is on (515.1, 515.2). The Rainbow is the 1x1 structure entry P42 made,
// never placed at random when it is built (701.5); while it is not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** A day is a rainbow day 1 time in 7. @rule 515.1 */
const CHANCE = 1 / 7;
/** Points for standing on the rainbow at the end of the day. @rule 515.1 */
const POINTS = 5;

/** The Rainbow, the structure P42 made. @rule 515.2 */
const rainbowOf = (ctx: any) => entryMadeBy(ctx.catalog, "P42", "structure");

export default defineRule({
  rule: 515,
  /** The Rainbow is never placed at random when it is built: this rule says where it appears. @rule 515.2 */
  placement(ctx, entry) {
    const rainbow = rainbowOf(ctx);
    return rainbow && entry.id === rainbow.id ? null : undefined;
  },
  /** End the rainbow day that is ending, then roll for the next day. @rule 515.1, 515.2, 515.3 */
  night(ctx) {
    const rainbow = rainbowOf(ctx);
    if (!rainbow) return [];
    const out: any[] = [];
    const living = ctx.players.filter((p) => p.state === "living");
    // 515.3: the rainbow day ends now; who stands on a rainbow is taken from where the pieces stand when this rule acts
    const removed = new Set<any>();
    for (const s of ctx.structures ?? []) {
      if (s.entry !== rainbow.id) continue;
      for (const p of living) {
        if (structureAt(ctx, p.x, p.y, p.z)?.id === s.id) out.push(effects.points(p.ref, POINTS, "standing on the rainbow"));
      }
      out.push(effects.remove({ structure: s.id }));
      removed.add(s.id);
    }
    // 515.1, 515.2: roll for the day that follows
    if (ctx.rng() >= CHANCE) return out;
    /** A tile no piece, creature or structure is on (a rainbow that just left does not count). @rule 515.2 */
    const clear = (t: Pos) => {
      if (ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z)) return false;
      if (ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z)) return false;
      const s = structureAt(ctx, t.x, t.y, t.z);
      return !s || removed.has(s.id);
    };
    const options = (ctx.tiles.list() as Pos[]).filter(clear);
    if (!options.length) return out;   // no tile qualifies: none appears (515.2)
    const t = options[Math.floor(ctx.rng() * options.length)];
    out.push(effects.place(rainbow.id, { x: t.x, y: t.y, z: t.z }));
    return out;
  },
});
