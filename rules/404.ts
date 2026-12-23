// Rule 404, How the game ends. After a night in which someone died, once all the night's bites are done: one living player left = Last one standing
// (404.3), none = Everyone dead (404.4). Paradox (404.2) is a moderator's ruling, not decided here. A game with several living players goes on.
// Title defended (404.5, P123, amended by P130: the winner must have been the Champion when that night began, and the game is marked ended with
// them recorded as its winner) is dormant: the engine ends a game only from this hook after a night's deaths, and nothing records who was the
// Champion when a night began (ctx.eraEnded names only the winner, a night late), so this module does nothing for it until the engine can.
// Back to back (404.6, P134: the Era's winner also won the Era just before it) is dormant for the same reason: no hook or effect can end the
// game on the night an Era is won, so this module does nothing for it until the engine can.
import { defineRule, effects } from "promptocracy/engine";

export default defineRule({
  rule: 404,
  /** @rule 404.3, 404.4 */
  ending(ctx) {
    const living = ctx.players.filter((p) => p.state === "living");
    if (living.length === 1) return effects.gameOver("last_standing", living[0].ref, "was the last one living");
    if (living.length === 0) return effects.gameOver("everyone_dead", null, "everyone died");
    return null;
  },
});
