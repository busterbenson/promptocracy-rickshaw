// Rule 531, Structures each Era (P75). At the start of each Era, structures from the catalog appear on the board: 5 picks, each a random structure
// and a random tile where all the tiles that structure needs are charted and unoccupied (701.5); a pick that does not fit is not placed (531.1).
// An Era is decided as its night closes, after the rules acted, and the next night's rules are the first told (ctx.eraEnded), so this acts then, on
// the first night of the new Era, as 529.2 does it (531.2). The
// structures drawn from are those no older rule places itself (531.4): the older rule prevails where the two can't both be followed (108.1).
// P75 was voted as a new rule 524; commission W23 took 524 before it landed, so it is 531 (107.9). This rule is the first to need a structure's
// size, so it defines the attribute (703.1, 703.3, 704.1).
import { attr, defineRule, effects, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The size a structure has: the attribute this rule defines, the tiles a structure needs (701.5, 704.1). @rule 531.3 */
export const attributes = [
  { key: "size", type: "size", kinds: ["structure"], missing: "Not drawn by 531", meaning: "How many tiles a structure covers: its width by its height. A structure needs every one of its tiles charted and unoccupied (701.5)." },
];

/** How many structures a night an Era ends tries to place (531.1). @rule 531.1 */
const PICKS = 5;

/**
 * The commissions and proposals whose structures an older rule places itself: P28 (510.2), P33 (511.2), P42 (515.2), P43 (516.3), W14 (612.2), W26 (529.2). These are
 * the structures a rule's `placement` hook answers for; rules/531.test.ts fails when a structure gains such a rule (or this list names one that has none). @rule 531.4
 */
const OWN_PLACED = new Set(["P28", "P33", "P42", "P43", "W14", "W26"]);

/** A structure's footprint from its size, which a catalog holds as {w, h} or as text like 2x2; null when it has none. @rule 531.3 */
const footprintOf = (entry: any): { w: number; h: number } | null => {
  const v: any = attr(entry, "size");
  const m: any = v && typeof v === "object" ? [null, v.w, v.h] : /^\s*(\d+)\s*[x×]\s*(\d+)\s*$/i.exec(String(v ?? ""));
  const w = Number(m?.[1]), h = Number(m?.[2]);
  return Number.isInteger(w) && Number.isInteger(h) && w >= 1 && h >= 1 ? { w, h } : null;
};

export default defineRule({
  rule: 531,
  /** On the first night of a new Era, up to 5 random structures appear, each where all its tiles are charted and unoccupied. @rule 531.1, 531.2, 531.3 */
  night(ctx) {
    if (!ctx.eraEnded) return [];
    /** The structures drawn from: every one in the catalog with a size that no older rule places itself. @rule 531.4 */
    const pool = (ctx.catalog as any[]).filter((e) => e && e.kind === "structure" && !OWN_PLACED.has(e.madeBy) && footprintOf(e));
    if (!pool.length) return [];
    const used = new Set<string>();   // the tiles the structures this night already picked cover
    /** A charted tile no piece, creature or structure is on, and none picked tonight. @rule 531.3 */
    const free = (t: Pos) =>
      ctx.tiles.has(t.x, t.y, t.z) &&
      !used.has(`${t.x},${t.y},${t.z}`) &&
      !ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) &&
      !ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z) &&
      !structureAt(ctx, t.x, t.y, t.z);
    /** Every tile of the footprint from this lowest corner is charted and unoccupied. @rule 531.1, 701.5 */
    const fits = (t: Pos, w: number, h: number) => {
      for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < h; dy++) if (!free({ x: t.x + dx, y: t.y + dy, z: t.z })) return false;
      return true;
    };
    const out: any[] = [];
    for (let n = 0; n < PICKS; n++) {
      const entry = pool[Math.floor(ctx.rng() * pool.length)];
      const { w, h } = footprintOf(entry)!;
      const spots = (ctx.tiles.list() as Pos[]).filter((t) => fits(t, w, h));
      if (!spots.length) continue;   // it does not fit anywhere: not placed (531.1)
      const t = spots[Math.floor(ctx.rng() * spots.length)];
      for (let dx = 0; dx < w; dx++) for (let dy = 0; dy < h; dy++) used.add(`${t.x + dx},${t.y + dy},${t.z}`);
      out.push(effects.place(entry.id, { x: t.x, y: t.y, z: t.z }));
    }
    return out;
  },
});
