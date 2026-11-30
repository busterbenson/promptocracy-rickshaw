// Rule 601, Hearts: a creature's hearts are catalog data (601.2); a player's hearts start at hearts.start (601.1, the site sets them at join).
// Reaching 0 is dying (601.3, applied by the engine's night board with rule 603). This module defines the attribute.
// 601.4 (P34): a living player who picks up a Flower (W4) from a tile (511.3) gets 1 heart back, up to the most they can have (601.1).
// The engine has no effect that gives a player a heart back, so that part waits: this module's afterAction returns no effects.
import { defineRule } from "promptocracy/engine";

/** The attribute this rule defines (703.1): a creature's hearts. A creature with none can't lose any (601.2). */
export const attributes = [
  { key: "hearts", type: "number", whole: true, min: 0, kinds: ["creature"], missing: "Can't be hurt", meaning: "How many hearts the creature has. At 0 it dies (601.3)." },
];

export default defineRule({
  rule: 601,
  /** A heart back for picking up a Flower waits for an engine effect that gives a player a heart; until then nothing happens. @rule 601.4 */
  afterAction() {
    return [];
  },
});
