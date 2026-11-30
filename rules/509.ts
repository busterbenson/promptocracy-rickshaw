// Rule 509, Jostling (P20). Each night (the end of the day, 602.3), for each living player next to another living player (602.2), a 15% roll
// moves the other player 1 step at random onto an unoccupied charted tile (509.1). Pairs are found from where pieces stand when the rule acts,
// rolled in player order, and each move is made on a copy of the board so a later move sees an earlier one (509.2, 602.6).
import { defineRule, effects } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };
/** Steps, diagonals included (602.2). @rule 509.1 */
const dist = (a: Pos, b: Pos) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
/** The chance in 509.1. @rule 509.1 */
const CHANCE = 0.15;

export default defineRule({
  rule: 509,
  /** @rule 509.1, 509.2 */
  night(ctx) {
    const pieces = ctx.players.map((p) => ({ ref: p.ref, state: p.state, x: p.x, y: p.y, z: p.z }));
    const living = pieces.filter((p) => p.state === "living");
    /** Every piece and creature is a piece (504.2, 602.2). @rule 509.2 */
    const occupied = (t: Pos) => pieces.some((p) => p.x === t.x && p.y === t.y && p.z === t.z) || ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z);
    // 509.2: the pairs, from where the pieces stand when the rule acts
    const pairs: [typeof living[number], typeof living[number]][] = [];
    for (const a of living) for (const b of living) if (a !== b && a.z === b.z && dist(a, b) === 1) pairs.push([a, b]);
    const out: any[] = [];
    for (const [, other] of pairs) {
      if (ctx.rng() >= CHANCE) continue;
      const options: Pos[] = [];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const t = { x: other.x + dx, y: other.y + dy, z: other.z };
        if (ctx.tiles.has(t.x, t.y, t.z) && !occupied(t)) options.push(t);
      }
      if (!options.length) continue; // boxed in: stays where they are (509.2)
      const to = options[Math.floor(ctx.rng() * options.length)];
      out.push(effects.move(other.ref, to));
      other.x = to.x; other.y = to.y; other.z = to.z;
    }
    return out;
  },
});
