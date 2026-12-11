// Rule 202, Your turn: one turn a day each (202.1), and "up to 10 times, 1 space each time" (202.2, P78, P94).
// The distance of each move is turn.move_distance (1), checked in module 504. This module counts the acting player's own moves today
// (ctx.today.moves and ctx.leftToday, each move off a tile; ctx.turn.moved when neither is there, as in the turn guard's light question)
// and refuses an 11th. (Ending a turn and the midnight lock are the engine's own gates, 202.4 and 107.1.)
// Undoing your moves (202.2, P78) is dormant: the engine has no player action that puts a piece back by day and gives a move
// back, so no undo ever happens here and every move made counts toward the 10.
import { defineRule, refuse } from "promptocracy/engine";

/** @rule 202.2 */
const MOVES_PER_TURN = 10;

export default defineRule({
  rule: 202,
  /** @rule 202.1, 202.2, 202.5, 603.1 */
  actionAllowed(ctx, _actor, action) {
    // The dead have no turn (202.1) and can't move (202.5). A Ghost has a turn and can move (604.1, 202.5), so only a dead player who hasn't risen
    // is refused here; a Ghost's proposal is refused in module 604.
    const me = ctx.players.find((p) => p.ref === _actor.ref);
    if (me?.state === "dead") return refuse("You're dead (603.1).", 403);
    if (action.kind !== "move") return null;
    const fromToday = ((ctx as any).today?.moves ?? []).filter((m: any) => m.player === _actor.ref).length;
    const fromLeft = ((ctx as any).leftToday ?? []).filter((t: any) => t.player === _actor.ref).length;
    const made = Math.max(fromToday, fromLeft, (ctx as any).turn?.moved ? 1 : 0);
    if (made >= MOVES_PER_TURN) return refuse(`You already moved ${MOVES_PER_TURN} times today.`, 409);
    return null;
  },
});
