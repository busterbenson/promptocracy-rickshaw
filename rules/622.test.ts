import { test } from "node:test";
import assert from "node:assert/strict";
import { effects } from "promptocracy/engine";
import { makeCtx, validateEffect } from "promptocracy/engine/testing";
import rule, { DAYS, GOLD, HOLD_POINTS } from "./622.ts";

const fur = { id: "I11", kind: "item", name: "Charlie's Snowy Fur", madeBy: "W21", attrs: {} };
const gold = { id: "I3", kind: "item", name: "Gold Coins", madeBy: "P28", attrs: {} };
const flower = { id: "I1", kind: "item", name: "Flower", madeBy: "W4", attrs: {} };
const catalog = [flower, gold, fur];
/** A board on `day` where player a holds furs acquired on the given days (oldest first); `o.state` and `o.rng` change the player and the draw. */
const board = (acquired: number[], o: any = {}) => makeCtx({
  catalog: o.catalog ?? catalog, day: o.day ?? 6, rng: o.rng,
  players: [
    { ref: "a", x: 0, y: 0, state: o.state ?? "living", items: acquired.length ? { I11: acquired.length } : {}, acquired: acquired.length ? { I11: acquired } : {} },
    { ref: "b", x: 3, y: 3, items: {}, acquired: {} },
  ],
});
const use = (acquired: number[], o: any = {}, entry = "I11") => rule.useItem!(board(acquired, o), { ref: "a" }, entry) as any;
const night = (players: Array<[string, number[]]>, day: number) => {
  const ctx = makeCtx({ catalog, day, players: players.map(([ref, d]) => ({ ref, x: 0, y: 0, items: d.length ? { I11: d.length } : {}, acquired: d.length ? { I11: d } : {} })) });
  return (rule.night!(ctx, { applied: [] }) as any[]).filter((e) => e.type !== "points");   // 622.1's furs that disappear; 622.3's points are tested below
};

test("622.1: the rule's numbers are the voted ones: 1 to 5 Gold Coins, from the day after it is given, gone by the 5th day", () => {
  assert.deepEqual(GOLD, { min: 1, max: 5 });
  assert.deepEqual(DAYS, { from: 1, by: 5 });
  assert.equal((rule as any).rule, 622);
});

test("622.1: a fur can be turned in from the day after the day it was acquired, not on that day", () => {
  assert.match(use([6]).error, /from the day after/);        // got today
  assert.equal(use([5]), null);                              // got yesterday
  assert.equal(use([0]), null);                              // from before the first day
  assert.equal(use([1], { day: 6 }), null);
});
test("622.1: the oldest fur is the one judged (the site takes the oldest), so a fresh one beside an older one is usable", () => {
  assert.equal(use([2, 6]), null);
  assert.match(use([6, 6]).error, /from the day after/);
});
test("622.1: a fur given on, or passed, counts from the day its holder got it: the day is the holder's own", () => {
  assert.match(use([6], { day: 6 }).error, /from the day after/);
  assert.equal(use([6], { day: 7 }), null);
});
test("622.1: a rule about other items says nothing; a player who is not living is refused; holding none is the site's to say", () => {
  assert.equal(use([2], {}, "I1"), undefined);
  assert.equal(use([2], {}, "I3"), undefined);
  assert.equal(use([2], { state: "dead" }).status, 403);
  assert.equal(use([2], { state: "ghost" }).status, 403);
  assert.equal(use([]), null);
  assert.equal(rule.useItem!(board([2]), { ref: "nobody" }, "I11")!.status, 403);
});
test("622.1: with no fur or no Gold Coins in the catalog, the rule says nothing or refuses, and never throws", () => {
  assert.equal(use([2], { catalog: [flower, gold] }), undefined);
  assert.match(use([2], { catalog: [flower, fur] }).error, /no Gold Coins/);
  assert.deepEqual(rule.afterAction!(board([2], { catalog: [flower, fur] }), { ref: "a" }, { kind: "use_item", entry: "I11" } as any), []);
  assert.deepEqual(rule.night!(board([2], { catalog: [flower, gold] }), { applied: [] }), []);
});

test("622.1: using a fur gives 1 to 5 Gold Coins from the rule's own draw, 1 at the low end and 5 at the high end", () => {
  const draw = (v: number) => rule.afterAction!(board([1], { rng: () => v }), { ref: "a" }, { kind: "use_item", entry: "I11" } as any) as any[];
  assert.deepEqual(draw(0), [effects.grant("a", "I3", 1)]);
  assert.deepEqual(draw(0.2), [effects.grant("a", "I3", 2)]);
  assert.deepEqual(draw(0.5), [effects.grant("a", "I3", 3)]);
  assert.deepEqual(draw(0.79), [effects.grant("a", "I3", 4)]);
  assert.deepEqual(draw(0.999999), [effects.grant("a", "I3", 5)]);
  assert.equal(validateEffect(draw(0.5)[0]), null);
});
test("622.1: sweeping the draw from 0 up to just under 1, every count from 1 to 5 comes up, and none outside", () => {
  const seen = new Set<number>();
  for (let i = 0; i < 400; i++) {
    const out = rule.afterAction!(board([1], { rng: () => i / 400 }), { ref: "a" }, { kind: "use_item", entry: "I11" } as any) as any[];
    seen.add(out[0].count);
  }
  assert.deepEqual([...seen].sort(), [1, 2, 3, 4, 5]);
});
test("622.1: no other action, and no other item, is this rule's to answer", () => {
  assert.deepEqual(rule.afterAction!(board([1]), { ref: "a" }, { kind: "use_item", entry: "I1" } as any), []);
  assert.deepEqual(rule.afterAction!(board([1]), { ref: "a" }, { kind: "move", to: { x: 1, y: 0, z: 0 } } as any), []);
  assert.deepEqual(rule.afterAction!(board([1]), { ref: "a" }, { kind: "strike_player", target: "b" } as any), []);
});

test("622.1: at night a fur not turned in by the 5th day after it was acquired disappears, with nothing given", () => {
  assert.deepEqual(night([["a", [3]]], 8), [effects.take("a", "I11", 1)]);            // acquired day 3: the 5th day after is day 8, which has now ended
  assert.deepEqual(night([["a", [3]]], 7), []);                                       // night of day 7: the 5th day after has not come
  assert.deepEqual(night([["a", [3]]], 9), [effects.take("a", "I11", 1)]);            // a night that was missed catches it
});
test("622.1: the fur is still usable on the 5th day after it was acquired, and gone the night after", () => {
  assert.equal(use([3], { day: 8 }), null);
  assert.deepEqual(night([["a", [3]]], 8), [effects.take("a", "I11", 1)]);
});
test("622.1: only the furs that are old enough go, counted per player, oldest first", () => {
  assert.deepEqual(night([["a", [0, 1, 3, 4, 6]], ["b", [4, 5]]], 8), [effects.take("a", "I11", 3)]);
  assert.deepEqual(night([["a", [4, 5]], ["b", [3]]], 8), [effects.take("b", "I11", 1)]);
  assert.deepEqual(night([["a", []]], 8), []);
  assert.equal(validateEffect(night([["a", [1]]], 9)[0]), null);
});
test("622.1: a player who holds no fur loses none, and a fur held counts only up to what is held", () => {
  const ctx = makeCtx({ catalog, day: 9, players: [{ ref: "a", x: 0, y: 0, items: { I11: 1 }, acquired: { I11: [1, 2] } }] });
  assert.deepEqual((rule.night!(ctx, { applied: [] }) as any[]).filter((e) => e.type !== "points"), [effects.take("a", "I11", 1)]);
});

/** A night board for 622.3: each player is [ref, state, furs held]. @rule 622.3 */
const holdNight = (players: Array<[string, string, number]>, o: any = {}) => {
  const ctx = makeCtx({
    catalog: o.catalog ?? catalog, day: "day" in o ? o.day : 6,
    players: players.map(([ref, state, n]) => ({ ref, x: 0, y: 0, state, items: n ? { I11: n } : {}, acquired: n ? { I11: Array(n).fill(5) } : {} })),
  });
  return rule.night!(ctx, { applied: [] }) as any[];
};
/** The 15 points 622.3 gives a holder, as a literal effect. @rule 622.3 */
const point = (player: string) => ({ type: "points", player, delta: 15, reason: "holding Charlie's Snowy Fur" });

test("622.3: each night a living player who holds at least one fur gets 15 points, however many they hold", () => {
  assert.equal(HOLD_POINTS, 15);
  assert.deepEqual(holdNight([["a", "living", 1], ["b", "living", 3]]), [point("a"), point("b")]);
  for (const e of holdNight([["a", "living", 1]])) assert.equal(validateEffect(e), null);
});
test("622.3: a player who holds no fur, or is not living, gets nothing", () => {
  assert.deepEqual(holdNight([["a", "living", 0], ["b", "dead", 2], ["c", "ghost", 1]]), []);
});
test("622.3: a fur that disappears this night still counts: the point comes with the take", () => {
  const ctx = makeCtx({ catalog, day: 8, players: [{ ref: "a", x: 0, y: 0, state: "living", items: { I11: 1 }, acquired: { I11: [3] } }] });
  assert.deepEqual(rule.night!(ctx, { applied: [] }), [point("a"), { ...effects.take("a", "I11", 1) }]);
});
test("622.3: with no fur in the catalog, nobody gets a point", () => {
  assert.deepEqual(holdNight([["a", "living", 1]], { catalog: [flower, gold] }), []);
});
