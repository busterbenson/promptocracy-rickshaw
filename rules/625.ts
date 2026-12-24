// Rule 625, The Rest Calendar (commission W29). A living player holding the Water of Rest (the item W29 makes) picks 5 later days on the Rest
// Calendar (the feature W29 makes), the picks are fixed once confirmed, and on each picked night they get 5 points if living; then the jug is used
// up (625.1). The game has no power yet to let a player pick days on a calendar and to keep those picks, so this rule is dormant (107.10): it
// lets nobody use the Water of Rest, gives no points and takes no jug, until the engine can record the picked days.
import { defineRule } from "promptocracy/engine";

/** Dormant until the game can record a player's picked days: no hook, so nothing happens. @rule 625.1 */
export default defineRule({ rule: 625 });
