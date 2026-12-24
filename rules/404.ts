// Rule 404, How the game ends. After a night in which someone died, once all the night's bites are done: one living player left = Last one standing
// (404.3), none = Everyone dead (404.4). Paradox (404.2) is a moderator's ruling, not decided here. A game with several living players goes on.
// As the night closes, after the night has decided the Era (402.3), nightEnd (capability game-end; P140, clause 404.7) carries out the two endings that
// depend on an Era: Title defended (404.5, P123, amended by P130): the winner of the Era was already the Champion when that night began (the engine hands
// that Champion over as recorded before tonight's decision); Back to back (404.6, P134): the winner of the Era also won the Era just before it (the
// Eras' history, tonight's included). Each marks the game ended with that player as its winner. A night that decides no Era ends nothing.
// 404.5 is checked first, so a player who is both gets Title defended.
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
  /** @rule 404.5, 404.6, 404.7 */
  nightEnd(_ctx, { won, champion, eras }) {
    if (!won) return [];
    if (champion && champion === won.winner) return [effects.endGame("Title defended", won.winner, "was the Champion when the night began and won the Era again (404.5)")];
    const before = eras[eras.length - 2];
    if (before && before.champion && before.champion === won.winner) return [effects.endGame("Back to back", won.winner, "won two Eras in a row (404.6)")];
    return [];
  },
});
