// Rule 620, Diagonal Darning (P69). At night, each set of three living players on one diagonal line, each next to the one beside
// them (602.2), is a seam: one roll for the set, 1 in 10, and on a hit each of the three gets 1 heart back; the engine caps it at
// the most a player can have (601.1). Rows and columns don't count (620.1). The three stand on one level, and on a longer diagonal
// every three in a row along it are a set of their own, each rolled on its own (620.2).
import { defineRule, effects } from "promptocracy/engine";

type P = { ref: string; x: number; y: number; z: number; state: string };

/** The key of a tile, for finding who stands on it. @rule 620.1 */
function keyOf(x: number, y: number, z: number): string {
  return `${x},${y},${z}`;
}

/** Every set of three living players on one diagonal, each next to the one beside them, westmost first. @rule 620.1, 620.2 */
function seams(players: P[]): P[][] {
  const living = players.filter((p) => p.state === "living");
  const byTile = new Map<string, P>();
  for (const p of living) byTile.set(keyOf(p.x, p.y, p.z), p);
  const starts = [...living].sort((a, b) => a.x - b.x || a.y - b.y || a.z - b.z);
  const out: P[][] = [];
  for (const p of starts) {
    for (const dy of [1, -1]) {
      const b = byTile.get(keyOf(p.x + 1, p.y + dy, p.z));
      const c = byTile.get(keyOf(p.x + 2, p.y + 2 * dy, p.z));
      if (b && c) out.push([p, b, c]);
    }
  }
  return out;
}

export default defineRule({
  rule: 620,
  /** @rule 620.1, 620.2 */
  night(ctx) {
    const out: any[] = [];
    for (const set of seams(ctx.players as any)) {
      if (ctx.rng() < 0.1) for (const p of set) out.push(effects.heal(p.ref, 1));
    }
    return out;
  },
});
