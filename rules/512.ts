// Rule 512, Pinecones (W11). Each player starts with 3 Pinecones, the item W11 made, held in their inventory: the items they hold
// (512.1, 512.2). A player who joins gets them when they join; a player already in the game gets them the first night this rule is in
// effect (512.3). Each of the 3 is a grant with its own once key, so it reaches each player at most once ever. While the Pinecone is
// not in the catalog the rule does nothing (703.4).
import { defineRule, effects, entryMadeBy } from "promptocracy/engine";

/** The Pinecone, the item W11 made. @rule 512.1 */
const pineconeOf = (ctx: any) => entryMadeBy(ctx.catalog, "W11", "item", "Pinecone");

/** The once keys of the 3 start Pinecones: one each, so all 3 reach a player and none reaches them twice. @rule 512.1, 512.3 */
export const ONCE_KEYS = ["W11-pinecone-1", "W11-pinecone-2", "W11-pinecone-3"];

/** The 3 start Pinecones for one player. @rule 512.1, 512.2, 512.3 */
export const startGrants = (ref: string, id: string) => ONCE_KEYS.map((once) => (effects.grant as any)(ref, id, { once }));

/** Whether a grant keeps its once key, so the night can't give the Pinecones twice. @rule 512.3 */
const onceKept = (id: string) => JSON.stringify(startGrants("_", id)[0]).includes(ONCE_KEYS[0]);

export default defineRule({
  rule: 512,
  /** A player who joins starts with 3 Pinecones. @rule 512.1, 512.2 */
  onJoin(ctx: any, joiner: any) {
    const pinecone = pineconeOf(ctx);
    if (!pinecone || !joiner) return [];
    return startGrants(joiner.ref, pinecone.id);
  },
  /** A player already in the game gets their 3 Pinecones the first night, and never again. @rule 512.3 */
  night(ctx: any) {
    const pinecone = pineconeOf(ctx);
    if (!pinecone || !onceKept(pinecone.id)) return [];
    return ctx.players.flatMap((p: any) => startGrants(p.ref, pinecone.id));
  },
});
