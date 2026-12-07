// Rule 530, Rolling the Era Dice (W26). A living player rolls the Era Dice (rule 529) by their own move onto a tile next to one of its tiles,
// on its level (602.2), and the roll happens at once (530.2). The dice's hidden nature is picked from the dice itself, so it is the same for its
// whole time on the board and nothing shows it (529.3). All bad gives a bad outcome, all good a good one, mixed either, half the time each; good
// is 5 points, bad takes 5 points away, never below 0 (530.3). After that first roll the dice leaves the board (530.1). Rolling as an action of
// its own, without a move, waits for a power the game doesn't have (107.10). While the entry is not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The Era Dice, the structure W26 makes. @rule 529.2 */
const diceOf = (ctx: any) => entryMadeBy(ctx.catalog, "W26", "structure");
/** Points a good outcome gives and a bad one takes away. @rule 530.3 */
const POINTS = 5;

/** The dice's hidden nature, picked at random from the dice itself, the same every time it is asked. @rule 529.1, 529.3 */
const natureOf = (s: { id: any }): "bad" | "mixed" | "good" => {
  let h = 5381;
  for (const ch of `era-dice:${s.id}`) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return (["bad", "mixed", "good"] as const)[h % 3];
};

/** Steps from a tile to the nearest tile of a structure's footprint, diagonals included (602.2). @rule 530.2 */
const stepsTo = (p: Pos, s: any) => {
  const dx = p.x < s.x ? s.x - p.x : p.x > s.x + s.w - 1 ? p.x - (s.x + s.w - 1) : 0;
  const dy = p.y < s.y ? s.y - p.y : p.y > s.y + s.h - 1 ? p.y - (s.y + s.h - 1) : 0;
  return Math.max(dx, dy);
};

export default defineRule({
  rule: 530,
  /** A living player's move next to the Era Dice rolls it; the outcome comes from its nature, and the dice leaves the board. @rule 530.1, 530.2, 530.3 */
  afterAction(ctx, actor, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const dice = diceOf(ctx);
    if (!dice) return [];
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const to = action.to as Pos;
    const s = (ctx.structures ?? []).find((x: any) => x.entry === dice.id && (x.z ?? 0) === to.z && stepsTo(to, x) === 1);
    if (!s) return [];
    const nature = natureOf(s);
    const good = nature === "good" || (nature === "mixed" && ctx.rng() < 0.5);
    const out: any[] = [];
    if (good) out.push(effects.points(me.ref, POINTS, "a good roll of the Era Dice"));
    else {
      const lose = Math.min(POINTS, Math.max(0, me.score ?? 0));
      if (lose > 0) out.push(effects.points(me.ref, -lose, "a bad roll of the Era Dice"));
    }
    out.push(effects.remove({ structure: s.id }));
    return out;
  },
});
