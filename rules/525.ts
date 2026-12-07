// Rule 525, Flowers on avatars (P76): a living player who gives a Flower (W4) to a creature next to them (609.1) is drawn with that flower on their avatar until the
// next day. Dormant (107.10): the engine has no hook or effect that changes how a player's piece or avatar is drawn (creatureDrawing is for creatures only), so this
// rule has no hooks yet. It allows everything and returns no effects; the give itself is rule 609's. The moderator finishes it once the engine can draw a player's avatar.
import { defineRule } from "promptocracy/engine";

export default defineRule({
  rule: 525,
});
