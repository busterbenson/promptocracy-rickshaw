// Rule 610, Healing at the House (P45). Once a day, a living player next to the House (S1) gets 1 heart back, up to the most they can have (610.1, 601.1).
// The once a day is the night: after the creatures have bitten (602 acts before 610, 602.6), each player living then whose nearest House tile is
// 1 step away gets a heal effect; the engine caps it at hearts.start (610.2). The House is found by its commission (W6); with none on the board nothing happens.
// 610.3 (P85): at night, after the bites, a living player standing on any tile of the Meditation Hut (W25) gets 1 heart back too, capped the same way.
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type S = { x: number; y: number; z: number; w: number; h: number };

/** Steps from a tile to the nearest tile of a structure's footprint, diagonals included (602.2). @rule 610.2 */
function stepsTo(p: { x: number; y: number }, s: S): number {
  const dx = p.x < s.x ? s.x - p.x : p.x > s.x + s.w - 1 ? p.x - (s.x + s.w - 1) : 0;
  const dy = p.y < s.y ? s.y - p.y : p.y > s.y + s.h - 1 ? p.y - (s.y + s.h - 1) : 0;
  return Math.max(dx, dy);
}

/** The structures on the board that are the entry a commission made, as footprints. @rule 610.2, 610.3 */
function placed(ctx: any, ticket: string): S[] {
  const entry = entryMadeBy(ctx.catalog, ticket, "structure");
  if (!entry) return [];
  return (ctx.structures ?? []).filter((s: any) => s.entry === entry.id) as S[];
}

export default defineRule({
  rule: 610,
  /** @rule 610.1, 610.2, 610.3 */
  night(ctx) {
    const living = ctx.players.filter((p) => p.state === "living");
    const houses = placed(ctx, "W6");
    const huts = placed(ctx, "W25");
    const out: any[] = [];
    for (const p of living) {
      if (houses.some((s) => stepsTo(p, s) === 1)) out.push(effects.heal(p.ref, 1));
    }
    for (const p of living) {
      if (huts.some((s) => s.z === p.z && stepsTo(p, s) === 0)) out.push(effects.heal(p.ref, 1));
    }
    return out;
  },
});
