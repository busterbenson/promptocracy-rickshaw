// Rule 519, The hidden Flashlight (W16). The Flashlight is the item W16 makes (519.2). The game keeps no record a rule could hide it in,
// so its hiding place is worked out the same way every time: one ground tile of the starting island (503.1), drawn from the Flashlight's
// id (519.1, 519.2). A living player who moves onto that tile by their own move, while no player or creature holds the Flashlight,
// receives it, and nobody receives it there more than once (the grant's once key). While the Flashlight is not in the catalog the rule
// does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

type Pos = { x: number; y: number; z: number };

/** The once key of the Flashlight's grant: nobody receives it there more than once. @rule 519.2 */
export const ONCE_KEY = "w16-flashlight";

/** The Flashlight, the item W16 made. @rule 519.2 */
const flashlightOf = (ctx: any) => entryMadeBy(ctx.catalog, "W16", "item");

/** A fixed draw from a text: the same text always gives the same number. @rule 519.2 */
const draw = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

/** The ground tile of the starting island the Flashlight is hidden on, drawn from its id. @rule 519.1, 519.2 */
export const hiddenTile = (ctx: any, entry: { id: string }): Pos => {
  const island = ctx.settings?.["board.island"] ?? {};
  const w = Math.max(1, Number(island.width) || 8);
  const h = Math.max(1, Number(island.height) || 8);
  const n = draw(`${entry.id}|W16`) % (w * h);
  return { x: (n % w) - Math.floor(w / 2), y: Math.floor(n / w) - Math.floor(h / 2), z: 0 };
};

/** Whether any player or creature holds the Flashlight. @rule 519.2 */
const held = (ctx: any, id: string) =>
  (ctx.players ?? []).some((p: any) => (p.items?.[id] ?? 0) > 0) ||
  (ctx.creatures ?? []).some((c: any) => (c.items?.[id] ?? 0) > 0);

export default defineRule({
  rule: 519,
  /** The first living player to move onto the hidden tile receives the Flashlight. @rule 519.1, 519.2 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!action || action.kind !== "move" || !action.to) return [];
    const flashlight = flashlightOf(ctx);
    if (!flashlight) return [];
    const me = (ctx.players ?? []).find((p: any) => p.ref === actor.ref);
    if (!me || me.state !== "living") return [];
    const t = hiddenTile(ctx, flashlight);
    if (action.to.x !== t.x || action.to.y !== t.y || action.to.z !== t.z) return [];
    if (!ctx.tiles.has(t.x, t.y, t.z) || held(ctx, flashlight.id)) return [];
    return [effects.grant(me.ref, flashlight.id, 1, { once: ONCE_KEY })];
  },
});
