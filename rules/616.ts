// Rule 616, The Ancient Toad (W18). The Ancient Toad is the creature W18 makes (616.2). The game keeps no record a rule could keep the secret tile in, so it is worked out the same way every time: one
// ground tile of the starting island (503.1), drawn from the Toad's id (616.1, 616.2). A living player stands on it when they move onto it by their own move. That player, and only that player, is shown
// a Toad card with a limerick (the platform's showCard effect, a private card: nothing about it is public, so the tile stays secret). The limerick is the next one in the list for each find, so they add up.
// While the Toad is not in the catalog the rule has no secret tile (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The Toad's limericks of ancient frog wisdom that seem unhelpful but add up: a player's Nth find shows the Nth, then they begin again. @rule 616.1 */
export const LIMERICKS = [
  "An ancient old toad on a stone\nSaid, \"Sitting is better alone.\nThe more that you roam,\nThe less you are home.\"\nThen he sat there, and sat there, and shone.",
  "Said the toad, \"If you wish to go far,\nFirst find out precisely where you are.\nThen stay there a while;\nIt's a wonderful style.\"\nAnd he blinked, like a slow, mossy star.",
  "The toad said, \"The pond isn't deep,\nBut it holds what you're too proud to keep.\nSo drop it, and stay,\nAnd then hop away.\"\nAnd he yawned, and he went back to sleep.",
  "Said the toad, with a blink and a croak,\n\"The wisest of words are unspoke.\nSo I won't say a thing\nAbout winter or spring.\"\nAnd that was the whole of the joke.",
  "An ancient old toad, on the third\nVisit, said nothing, not one single word.\nBut you left with a feeling\nOf slow, mossy healing,\nThe sort that is felt, never heard.",
];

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

/** The limerick for a player's Nth find (1 is the first): the list in order, then again. @rule 616.1 */
export const limerickFor = (find: number): string => LIMERICKS[(Math.max(1, find) - 1) % LIMERICKS.length];

/** How many times the player has found the Toad, this move included: every earlier own move onto the secret tile after the Toad was made (the catalog entry's day), plus this one. @rule 616.1, 617.2 */
export const findsSoFar = (ctx: any, actor: any, entry: any): number =>
  ctx.visitsTo(actor.ref, secretTile(ctx, entry)).filter((d: number) => d > (entry.day ?? 0)).length + 1;

export default defineRule({
  rule: 616,
  /** A living player's own move onto the secret tile shows that player, and only them, a Toad card with a limerick. @rule 616.1 */
  afterAction(ctx: any, actor: any, action: any) {
    if (!standsOnSecretTile(ctx, actor, action)) return [];
    const toad = toadOf(ctx)!;
    return [effects.showCard(actor.ref, toad.id, limerickFor(findsSoFar(ctx, actor, toad)))];
  },
});
