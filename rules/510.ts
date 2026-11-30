// Rule 510, Treasure chests (P28). Each night, when three living players on one level each stand next to the other two (602.2), one treasure
// chest appears on a random charted tile exactly 3 steps from one of them that no piece, creature or structure is on (510.1, 510.2). The chest is
// only ever put on the board by this rule, never at random when it is built (701.5). The first living player to reach a chest, by moving onto it or
// by standing on it at night, is given one treasure picked at random, and that chest leaves the board (510.3). The chest and the treasures are the
// catalog entries P28 made; while there are none the rule does nothing (703.4). A Wish's power to choose where to move needs a power the engine
// doesn't have yet (a held item that lets a move go anywhere), so that part does nothing for now (107.10).
import { defineRule, effects, entryMadeBy, structureAt } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** Steps, diagonals included (602.2). @rule 602.2 */
const dist = (a: Pos, b: Pos) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
/** Next to means 1 step away, on one level (602.2). @rule 602.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && dist(a, b) === 1;
/** How far from one of the three the chest appears. @rule 510.1 */
const STEPS = 3;

/** The chest P28 put in the catalog. @rule 510.1 */
const chestOf = (ctx: any) => entryMadeBy(ctx.catalog, "P28", "structure");
/** The treasures: the items P28 put in the catalog (an invisible cloak, gold coins, a wish). @rule 510.1 */
const treasuresOf = (ctx: any) => ctx.catalog.filter((e: any) => e.kind === "item" && e.madeBy === "P28");

/** One treasure at random, for the player who reached the chest, and the chest leaves the board. @rule 510.1, 510.3 */
const open = (ctx: any, ref: string, structureId: any, treasures: any[]) => [
  effects.grant(ref, treasures[Math.floor(ctx.rng() * treasures.length)].id),
  effects.remove({ structure: structureId }),
];

export default defineRule({
  rule: 510,
  /** The chest is never placed at random when it is built: this rule says where it appears. @rule 510.2, 701.5 */
  placement(ctx, entry) {
    const chest = chestOf(ctx);
    return chest && entry.id === chest.id ? null : undefined;
  },
  /** A living player who moves onto a chest reaches it first. @rule 510.1, 510.3 */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const chest = chestOf(ctx);
    const treasures = treasuresOf(ctx);
    if (!chest || !treasures.length) return [];
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const s = structureAt(ctx, action.to.x, action.to.y, action.to.z);
    if (!s || s.entry !== chest.id) return [];
    return open(ctx, me.ref, s.id, treasures);
  },
  /** @rule 510.1, 510.2, 510.3 */
  night(ctx) {
    const chest = chestOf(ctx);
    const treasures = treasuresOf(ctx);
    if (!chest || !treasures.length) return [];
    const out: any[] = [];
    const living = ctx.players.filter((p) => p.state === "living");
    // 510.3: a living player standing on a chest at night (pushed there, 509) reaches it; the first in player order
    const removed = new Set<any>();
    for (const s of ctx.structures ?? []) {
      if (s.entry !== chest.id) continue;
      const on = living.find((p) => structureAt(ctx, p.x, p.y, p.z)?.id === s.id);
      if (!on) continue;
      out.push(...open(ctx, on.ref, s.id, treasures));
      removed.add(s.id);
    }
    // 510.2: three living players, each next to the other two, on one level, from where the pieces stand now
    const members = new Set<any>();
    for (let i = 0; i < living.length; i++) for (let j = i + 1; j < living.length; j++) for (let k = j + 1; k < living.length; k++) {
      const [a, b, c] = [living[i], living[j], living[k]];
      if (nextTo(a, b) && nextTo(a, c) && nextTo(b, c)) { members.add(a); members.add(b); members.add(c); }
    }
    if (!members.size) return out;
    /** A tile no piece, creature or structure is on (a chest just opened has left). @rule 510.2 */
    const clear = (t: Pos) => {
      if (ctx.players.some((p) => p.x === t.x && p.y === t.y && p.z === t.z)) return false;
      if (ctx.creatures.some((c) => c.x === t.x && c.y === t.y && c.z === t.z)) return false;
      const s = structureAt(ctx, t.x, t.y, t.z);
      return !s || removed.has(s.id);
    };
    const seen = new Set<string>();
    const options: Pos[] = [];
    for (const p of members) {
      for (let dx = -STEPS; dx <= STEPS; dx++) for (let dy = -STEPS; dy <= STEPS; dy++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== STEPS) continue;
        const t = { x: p.x + dx, y: p.y + dy, z: p.z };
        const key = `${t.x},${t.y},${t.z}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (ctx.tiles.has(t.x, t.y, t.z) && clear(t)) options.push(t);
      }
    }
    if (!options.length) return out;   // no tile qualifies: none appears (510.2)
    out.push(effects.place(chest.id, options[Math.floor(ctx.rng() * options.length)]));
    return out;
  },
});
