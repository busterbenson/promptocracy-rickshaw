// Rule 512, Pinecones (W11). Each player starts with 3 Pinecones, the item W11 made, held in their inventory: the items they hold
// (512.1, 512.2). A player who joins gets them when they join; a player already in the game gets them the first night this rule is in
// effect (512.3). Each of the 3 is a grant with its own once key, so it reaches each player at most once ever. While the Pinecone is
// not in the catalog the rule does nothing (703.4). A player who joins after day 1 also gets 1 Flower (W4) when they join, once ever
// (512.4); at night a player already in the game who joined after day 1 gets the Flower too, under the same once key (ctx.players[i].joinedDay).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The Pinecone, the item W11 made. @rule 512.1 */
const pineconeOf = (ctx: any) => entryMadeBy(ctx.catalog, "W11", "item", "Pinecone");

/** The once keys of the 3 start Pinecones: one each, so all 3 reach a player and none reaches them twice. @rule 512.1, 512.3 */
export const ONCE_KEYS = ["w11-pinecone-1", "w11-pinecone-2", "w11-pinecone-3"];

/** The 3 start Pinecones for one player. @rule 512.1, 512.2, 512.3 */
export const startGrants = (ref: string, id: string) => ONCE_KEYS.map((once) => effects.grant(ref, id, 1, { once }));

/** Whether a grant keeps its once key, so the night can't give the Pinecones twice. @rule 512.3 */
const onceKept = (id: string) => (startGrants("_", id)[0] as any).once === ONCE_KEYS[0];

/** The Flower, the item W4 made. @rule 512.4 */
const flowerOf = (ctx: any) => entryMadeBy(ctx.catalog, "W4", "item");

/** The once key of the late joiner's Flower, so nobody gets it more than once. @rule 512.4 */
export const FLOWER_ONCE = "p73-join-flower";

/** A player who joins after day 1 gets 1 Flower when they join. @rule 512.4 */
const lateFlower = (ctx: any, ref: string) => {
  const flower = flowerOf(ctx);
  if (!flower || !(Number(ctx.day) > 1)) return [];
  return [effects.grant(ref, flower.id, 1, { once: FLOWER_ONCE })];
};

export default defineRule({
  rule: 512,
  /** A player who joins starts with 3 Pinecones, and one who joins after day 1 also gets 1 Flower. @rule 512.1, 512.2, 512.4 */
  onJoin(ctx: any, joiner: any) {
    if (!joiner) return [];
    const pinecone = pineconeOf(ctx);
    return [...(pinecone ? startGrants(joiner.ref, pinecone.id) : []), ...lateFlower(ctx, joiner.ref)];
  },
  /** A player already in the game gets their 3 Pinecones the first night, and never again. A player already in the game who joined after day 1
   * (joinedDay above 1) gets the 1 Flower of 512.4 the first night, under the join's own once key, so nobody gets it twice. @rule 512.3, 512.4 */
  night(ctx: any) {
    const pinecone = pineconeOf(ctx);
    const pineconeGrants = !pinecone || !onceKept(pinecone.id) ? [] : ctx.players.flatMap((p: any) => startGrants(p.ref, pinecone.id));
    const flower = flowerOf(ctx);
    const flowerGrants = !flower ? [] : ctx.players
      .filter((p: any) => Number.isInteger(p.joinedDay) && p.joinedDay > 1)
      .map((p: any) => effects.grant(p.ref, flower.id, 1, { once: FLOWER_ONCE }));
    return [...pineconeGrants, ...flowerGrants];
  },
});
