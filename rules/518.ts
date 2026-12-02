// Rule 518, Spells (W15). A player holding the Spellbook writes and names one spell, and the book then passes to a random player who gets
// its effect (518.1). The game can't yet take a spell a player writes, carry out its effect, or take the book from one player to give it to
// another, so this part waits for those powers (107.10): the rule gives nothing, and the book stays with whoever holds it.
import { defineRule } from "promptocracy/engine";

export default defineRule({
  rule: 518,
  /** Writing a spell, its effect and passing the book wait for powers the game doesn't have yet: nothing happens. @rule 518.1 */
  night(_ctx: any) {
    return [];
  },
});
