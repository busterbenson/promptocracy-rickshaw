// Rule 504, Moving and charting.
//   actionAllowed: you move only on your own level, within the move distance, onto a charted tile no other
//                  piece stands on (rule 202). A move with no destination is a question, and answers null.
//   afterAction:   when you move, every tile within the chart radius of where you land is charted (504.1); each newly charted
//                  tile is a random tile entry of the catalog, or blank when the catalog has none (504.3).
import { SHARED_TILES, chartedAround, defineRule, effects, refuse, withinSteps } from "promptocracy/engine";

export default defineRule({
  rule: 504,
  /** @rule 504.2, 602.2, 202.2, 518.2 */
  actionAllowed(ctx, actor, action) {
    if (action.kind !== "move" || !action.to) return null;
    const to = action.to;
    const me = ctx.players.find((p) => p.ref === actor.ref);
    if (!me) return refuse("Could not find your piece.", 500);
    if (to.z !== me.z) return refuse("You can only move on the level you are standing on.", 400);
    // A spell cast on this player last night (rule 518.2) gives them one step more or one fewer for the day, never fewer than 1.
    const spell = (ctx.spells?.active ?? []).find((x: any) => x.target === actor.ref && (x.effect === "extra_step" || x.effect === "fewer_step"));
    const distance = Math.max(1, ctx.settings["turn.move_distance"] + (spell ? (spell.effect === "extra_step" ? 1 : -1) : 0));
    if (!withinSteps(me.x, me.y, to.x, to.y, distance)) {
      return refuse(`That is not within ${distance} step${distance === 1 ? "" : "s"} of you.`, 400);
    }
    if (!ctx.tiles.has(to.x, to.y, to.z)) return refuse("That tile is not charted yet, so you cannot move there.", 400);
    if (!SHARED_TILES && (ctx.players.some((o) => o.ref !== actor.ref && o.x === to.x && o.y === to.y && o.z === to.z) || ctx.creatures.some((c) => c.x === to.x && c.y === to.y && c.z === to.z))) {
      return refuse("Another piece is standing there.", 409);
    }
    return null;
  },
  /** @rule 504.1, 504.3 */
  afterAction(ctx, _actor, action) {
    if (action.kind !== "move" || !action.to) return [];
    const { x, y, z } = action.to;
    const kinds = ctx.catalog.filter((e) => e.kind === "tile");
    const tiles = chartedAround(x, y, ctx.settings["board.chart_radius"]).map(([tx, ty]) => {
      const t: any = { x: tx, y: ty, z };
      if (kinds.length && !ctx.tiles.has(tx, ty, z)) t.entry = kinds[Math.floor(ctx.rng() * kinds.length)].id;
      return t;
    });
    return [effects.chart(tiles)];
  },
});
