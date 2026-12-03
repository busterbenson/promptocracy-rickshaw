// Rule 521, Storms (P52). Each night a storm appears over a random charted tile and the charted tiles next to it (602.2), told in the night's
// log, not an entry on the board (521.1). A living player standing in it can't be bitten by a hostile creature (602.5). The game keeps no record
// of where the storm is, so its middle tile is drawn from the night's day number among the charted tiles (521.2): the night hook that tells it
// and the bite question that night (602 acts after this rule) find the same tile. Creatures bite only at night, after this rule, so the storm
// they meet is the one this night made (521.2).
import { attr, defineRule, effects, refuse } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** A fixed draw from a text: the same text always gives the same number. @rule 521.2 */
const draw = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** The charted tiles in a fixed order, so the draw does not depend on how they are listed. @rule 521.2 */
const charted = (ctx: any): Pos[] =>
  (ctx.tiles.list() as Pos[])
    .map((t) => ({ x: t.x, y: t.y, z: t.z }))
    .sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);

/** The storm's middle tile tonight, drawn from the day number among the charted tiles, or null with no charted tile. @rule 521.1, 521.2 */
export const stormCentre = (ctx: any): Pos | null => {
  const tiles = charted(ctx);
  if (!tiles.length) return null;
  return tiles[draw(`storm|P52|${ctx.day}`) % tiles.length];
};

/** Whether a tile is in the storm: the middle tile or a charted tile next to it (one step, diagonals included, 602.2). @rule 521.1 */
export const inStorm = (ctx: any, t: Pos): boolean => {
  const c = stormCentre(ctx);
  if (!c || t.z !== c.z) return false;
  if (Math.max(Math.abs(t.x - c.x), Math.abs(t.y - c.y)) > 1) return false;
  return ctx.tiles.has(t.x, t.y, t.z);
};

export default defineRule({
  rule: 521,
  /** The storm appears, told in the night's log. @rule 521.1 */
  night(ctx: any) {
    const c = stormCentre(ctx);
    if (!c) return [];
    return [effects.log(`A storm appears over the tile at ${c.x}, ${c.y}, ${c.z} and the charted tiles next to it (521.1).`)];
  },
  /** A living player standing in the storm can't be bitten by a hostile creature. @rule 521.1 */
  biteAllowed(ctx: any, creature: any, player: any) {
    if (player.state !== "living") return null;
    if (attr(ctx.catalog.find((e: any) => e.id === creature.entry), "temper") !== "hostile") return null;
    return inStorm(ctx, { x: player.x, y: player.y, z: player.z }) ? refuse("A living player in the storm can't be bitten by a hostile creature (521.1).") : null;
  },
});
