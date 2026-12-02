// Rule 614, Mole Holes close (W14). When an Era ends (402.3), both Mole Holes close and leave the board (614.1). Rule code can't tell yet
// that an Era has ended (the engine ends it after 402's dayEnd, and no night rule is told), so this rule waits for that power (107.10):
// it removes nothing until then. When it can, it removes each Mole Hole (the structure W14 makes) the night the Era ends.
import { defineRule } from "promptocracy/engine";

export default defineRule({
  rule: 614,
  /** Both Mole Holes close when an Era ends; the night isn't told an Era ended, so nothing is removed yet (107.10). @rule 614.1 */
  night() {
    return [];
  },
});
