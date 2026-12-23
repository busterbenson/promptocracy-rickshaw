// Rule 608, Refuge (commission W6). A living player standing in any tile of a structure with the refuge attribute can't be bitten by a hostile creature. A creature's bite asks
// first (ctx.mayBite, 602.5); this rule is the answer. A structure's tiles stay open to walk on (it blocks nothing), so a player can stand in it.
// 608.2 (P87): a living player next to Charlie (C14, the creature commission W3 made) (602.2) can't be bitten by a hostile creature either. While Charlie is
// not in the catalog or not on the board, 608.2 protects nobody.
// 608.2 (P91): a living player standing on a Water tile (T3) can't be bitten by a hostile creature either.
// 608.3 (P101, P108, P114, P121, P127, P135): each night, a living player standing on a Water tile (T3) gets 25 points.
import { attr, defineRule, effects, entryMadeBy, refuse, structureAt } from "promptocracy/engine";

/** Points a living player on a Water tile gets each night. @rule 608.3 */
const WATER_POINTS = 25;

/** The attribute this rule defines (703.1): whether a structure is a refuge. A structure without it is not. */
export const attributes = [
  { key: "refuge", type: "yesno", kinds: ["structure"], missing: "No", meaning: "A living player standing in it can't be bitten by hostile creatures (608.1)." },
];

type Pos = { x: number; y: number; z: number };
/** Next to: 1 step away, diagonals included, on the same level (602.2). @rule 608.2 */
const nextTo = (a: Pos, b: Pos) => a.z === b.z && Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) === 1;

export default defineRule({
  rule: 608,
  /** @rule 608.1, 608.2 */
  biteAllowed(ctx, creature, player) {
    if (player.state !== "living" || attr(ctx.catalog.find((e) => e.id === creature.entry), "temper") !== "hostile") return null;
    const s = structureAt(ctx, player.x, player.y, player.z);
    if (s && attr(ctx.catalog.find((e) => e.id === s.entry), "refuge") === true) return refuse("A living player in a refuge can't be bitten by a hostile creature (608.1).");
    if (ctx.tiles?.get(player.x, player.y, player.z)?.entry === "T3") return refuse("A living player on a Water tile can't be bitten by a hostile creature (608.2).");
    const charlie = entryMadeBy(ctx.catalog, "W3", "creature");
    if (charlie && (ctx.creatures ?? []).some((c) => c.entry === charlie.id && nextTo(player, c))) {
      return refuse("A living player next to Charlie can't be bitten by a hostile creature (608.2).");
    }
    return null;
  },
  /** Each night, every living player standing on a Water tile (T3) gets 25 points. @rule 608.3 */
  night(ctx) {
    return ctx.players
      .filter((p) => p.state === "living" && ctx.tiles?.get(p.x, p.y, p.z)?.entry === "T3")
      .map((p) => effects.points(p.ref, WATER_POINTS, "standing on a Water tile (608.3)"));
  },
});
