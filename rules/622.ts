// Rule 622, Snowy Fur for gold (commission W21). From the day after they get it, a player can turn Charlie's Snowy Fur (the item W21 made) into a
// random 1 to 5 Gold Coins (I3), and a fur not turned in by the 5th day after it was given disappears with no gold (622.1).
// Dormant (107.10): the engine has no action that lets a player use up an item they hold for something in return, no effect that takes an item
// away from a player, and no record of the day a player was given an item. So this module answers no hook and returns no effect: no fur is turned
// into gold and none disappears until the engine has those powers, and the moderator finishes the rule then.
import { defineRule } from "promptocracy/engine";

/** The fewest and most Gold Coins a fur turns into, for when the rule can act. @rule 622.1 */
export const GOLD = { min: 1, max: 5 } as const;

/** The day after it is given a fur can be turned in, and the day it disappears by, counted from the day it was given. @rule 622.1 */
export const DAYS = { from: 1, by: 5 } as const;

export default defineRule({
  rule: 622,
});
