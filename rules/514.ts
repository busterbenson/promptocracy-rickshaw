// Rule 514, Chopping trees (W11). Chopping down a Douglas Fir Tree within 1 step, destroying it and getting 3 Wood, waits for powers the
// game doesn't have yet: a chop action a player can take, and a tree item on the board to chop (rule 513 can't place one yet).
// Until then the rule is in the rules and does nothing (107.10), so this module has no hooks.
import { defineRule } from "promptocracy/engine";

export default defineRule({ rule: 514 });
