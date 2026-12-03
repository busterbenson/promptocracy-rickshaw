// Rule 111, Chalant as a player (P51). Text only: nothing in the engine fires on it.
// 111.1 lets Chalant join as a player in its own session, with a private strategy. Joining, a session of its own and moving, voting and proposing are what any player
// already has (102.3, 202, 103.1, 104.3), and the strategy stays in that session, so no hook is needed.
// 111.2 (interpreted: P51) reads the last sentence of 111.1 so that 106.5 still holds: the moderator rules on a proposal of that player and the ruling is the other players'
// majority answer (104.1). A ruling is written by the moderator at night (106.5), outside the engine: the engine has no hook for a ruling, so no code asks the players or counts
// their answer. The module exists so the rule has its code and tests (107.4) and is claimed (@rule 111).
import { defineRule } from "promptocracy/engine";

export default defineRule({ rule: 111 });
