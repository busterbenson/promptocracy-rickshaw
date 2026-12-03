// Rule 616, The Ancient Toad (W18). The Ancient Toad is the creature W18 makes (616.2). The game keeps no record a rule could keep
// the secret tile in, so it is worked out the same way every time: one ground tile of the starting island (503.1), drawn from the
// Toad's id (616.1, 616.2). A living player stands on it when they move onto it by their own move. Showing that player a Toad card
// with a limerick needs a power the game doesn't have yet (no effect shows a card to one player), so for now the rule shows nothing
// (107.10). While the Toad is not in the catalog the rule has no secret tile (703.4).
import { defineRule, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The Ancient Toad, the creature W18 made. @rule 616.2 */
export const toadOf = (ctx: any) => entryMadeBy(ctx.catalog, "W18", "creature");

/** A fixed draw from a text: the same text always gives the same number. @rule 616.2 */
const draw = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** The secret tile of the Ancient Toad: a ground tile of the starting island, drawn from its id. @rule 616.1, 616.2 */
export const secretTile = (ctx: any, entry: { id: string }): Pos => {
  const island = ctx.settings?.["board.island"] ?? {};
  const w = Math.max(1, Number(island.width) || 8);
  const h = Math.max(1, Number(island.height) || 8);
  const n = draw(`${entry.id}|W18`) % (w * h);
  return { x: (n % w) - Math.floor(w / 2), y: Math.floor(n / w) - Math.floor(h / 2), z: 0 };
};

/** Whether this action is a living player standing on the Toad's secret tile by their own move. @rule 616.1, 616.2 */
export const standsOnSecretTile = (ctx: any, actor: any, action: any): boolean => {
  if (!action || action.kind !== "move" || !action.to) return false;
  const toad = toadOf(ctx);
  if (!toad) return false;
  const me = (ctx.players ?? []).find((p: any) => p.ref === actor?.ref);
  if (!me || me.state !== "living") return false;
  const t = secretTile(ctx, toad);
  if (action.to.x !== t.x || action.to.y !== t.y || action.to.z !== t.z) return false;
  return !!ctx.tiles?.has(t.x, t.y, t.z);
};

export default defineRule({
  rule: 616,
  /** A player on the secret tile is shown a Toad card: no effect can show one yet, so nothing happens. @rule 616.1 */
  afterAction(ctx: any, actor: any, action: any) {
    standsOnSecretTile(ctx, actor, action);
    return [];
  },
});
