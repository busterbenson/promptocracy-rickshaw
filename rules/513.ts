// Rule 513, Douglas Fir Trees (W11). Spending a Pinecone to place a Douglas Fir Tree on a tile within 1 step waits for powers the game
// doesn't have yet: a player action that spends an item they hold, and a way to put an item entry (the tree is an item) on the board.
// Until then the rule is in the rules and does nothing (107.10), so this module has no hooks.
import { defineRule } from "promptocracy/engine";

export default defineRule({ rule: 513 });
