// Rule 617, Finding the Ancient Toad (W18). A player finds the Toad by standing on its secret tile as rule 616 says (617.2): one ground tile of the starting island (503.1), drawn from the Toad's id,
// reached by a living player's own move. The platform counts a player's moves onto a tile across days (ctx.visitsTo), every move counting, twice in one day too (617.1). Only the visits after the
// day the Toad was made count (617.2). The third find gives 10 points, once: the points are given on exactly the third find, so a fourth gives nothing. While the Toad is not in the catalog there is
// nothing to find (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The finds a player needs for the points. @rule 617.1 */
export const FINDS_NEEDED = 3;

/** A fixed draw from a text, the same one rule 616 makes. @rule 617.2 */
const draw = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** The Toad's secret tile, the same one rule 616 draws. @rule 617.2 */
const secretOf = (ctx: any, toad: any) => {
  const island = ctx.settings?.["board.island"] ?? {};
  const w = Math.max(1, Number(island.width) || 8);
  const h = Math.max(1, Number(island.height) || 8);
  const n = draw(`${toad.id}|W18`) % (w * h);
  return { x: (n % w) - Math.floor(w / 2), y: Math.floor(n / w) - Math.floor(h / 2), z: 0 };
};

/** Whether this action is a find of the Ancient Toad: a living player's own move onto its secret tile. @rule 617.2 */
export const isFind = (ctx: any, actor: any, action: any): boolean => {
  if (!action || action.kind !== "move" || !action.to) return false;
  const toad = entryMadeBy(ctx.catalog, "W18", "creature");
  if (!toad) return false;
  const me = (ctx.players ?? []).find((p: any) => p.ref === actor?.ref);
  if (!me || me.state !== "living") return false;
  const t = secretOf(ctx, toad);
  if (action.to.x !== t.x || action.to.y !== t.y || action.to.z !== t.z) return false;
  return !!ctx.tiles?.has(t.x, t.y, t.z);
};

/** The points the third find gives. @rule 617.1 */
export const FIND_POINTS = 10;

export default defineRule({
  rule: 617,
  /** The third find, counting every move onto the secret tile after the Toad was made (this one included), gives 10 points; the fourth and later gives nothing, so it is once. @rule 617.1, 617.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!isFind(ctx, actor, action)) return [];
    const toad = entryMadeBy(ctx.catalog, "W18", "creature")!;
    const t = secretOf(ctx, toad);
    const finds = ctx.visitsTo(actor.ref, t).filter((d: number) => d > (toad.day ?? 0)).length + 1;
    return finds === FINDS_NEEDED ? [effects.points(actor.ref, FIND_POINTS, "found the Ancient Toad 3 times (617.1)")] : [];
  },
});
