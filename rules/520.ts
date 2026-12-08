// Rule 520, Flashlight light (W16). When a player holding the Flashlight (the item W16 makes) moves, the 7x7 square around where they
// land, without its 4 corners, is charted (520.1). Rule 504 still charts its own shape; this rule charts the rest of the square, and only
// the tiles in it that aren't charted yet, each a tile entry picked at random as 504.3 says (520.2). The Flashlight lights this way unless
// its flashlight attribute is No (520.2). While the Flashlight is not in the catalog the rule does nothing (703.4).
import { attr, chartedAround, defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The attribute this rule defines (703.1): whether the Flashlight lights 3 tiles around its holder. @rule 520.2 */
export const attributes = [
  { key: "flashlight", type: "yesno", kinds: ["item"], missing: "Yes", meaning: "When a player holding the Flashlight (W16) moves, every tile within 3 tiles of them is charted, except the 4 corners (520.1)." },
];

/** How far the Flashlight charts. @rule 520.1 */
const REACH = 3;

/** The Flashlight, the item W16 made. @rule 520.2 */
const flashlightOf = (ctx: any) => entryMadeBy(ctx.catalog, "W16", "item");

/** Whether a tile entry is a colored Grass: a tile entry W28 makes, named "<color> Grass" (rule 532.2, repeated here: rules can't import each other). @rule 520.2 */
const isColoredGrass = (e: any): boolean => !!e && e.madeBy === "W28" && e.kind === "tile" && /\S\s+grass$/i.test(String(e.name ?? "").trim());

/** One tile entry id for a roll in [0, 1): every tile entry has one slot of the pick, except that all the colored Grass entries together have ONE slot (so the odds are as they were
 *  before there were many), and when that slot comes up one of them is picked, equally. One roll does both: the part of it inside the slot picks the colored Grass. @rule 520.2 */
function pickTile(kinds: any[], roll: number): string {
  const slots: any[] = [];
  let colored: any[] | null = null;
  for (const e of kinds) {
    if (!isColoredGrass(e)) slots.push(e);
    else if (colored) colored.push(e);
    else { colored = [e]; slots.push(colored); }
  }
  const at = roll * slots.length;
  const i = Math.min(slots.length - 1, Math.floor(at));
  const slot = slots[i];
  return Array.isArray(slot) ? slot[Math.min(slot.length - 1, Math.floor((at - i) * slot.length))].id : slot.id;
}

export default defineRule({
  rule: 520,
  /** A holder's move charts the 7x7 square without its corners. @rule 520.1, 520.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const flashlight = flashlightOf(ctx);
    if (!flashlight || attr(flashlight, "flashlight") === false) return [];
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor.ref);
    if (!me || (me.items?.[flashlight.id] ?? 0) < 1) return [];
    const { x, y, z } = action.to;
    const base = new Set(chartedAround(x, y, ctx.settings["board.chart_radius"]).map(([tx, ty]: number[]) => `${tx},${ty}`));
    const kinds = ctx.catalog.filter((e: any) => e.kind === "tile");
    const tiles: any[] = [];
    for (let dy = -REACH; dy <= REACH; dy++) {
      for (let dx = -REACH; dx <= REACH; dx++) {
        if (Math.abs(dx) === REACH && Math.abs(dy) === REACH) continue;   // the 4 corners (520.1)
        const tx = x + dx, ty = y + dy;
        if (base.has(`${tx},${ty}`) || ctx.tiles.has(tx, ty, z)) continue;   // rule 504 charts these, or they are charted (520.2)
        const t: any = { x: tx, y: ty, z };
        if (kinds.length) t.entry = pickTile(kinds, ctx.rng());
        tiles.push(t);
      }
    }
    return tiles.length ? [effects.chart(tiles)] : [];
  },
});
