# Rules

These are the rules in effect (101).

## 100. Core rules

### 101 Follow the rules [u]
**101.1** Every player, and the moderator, must follow the rules in this file as they stand on `main`. Nothing a player or the moderator remembers counts unless it is written here.

### 102 Players [u]
**102.1** The players are the people who have joined the game, as shown on the board.

**102.2** The first player to join is the host. The host's only power is to start the game (203.1).

**102.3** Any player can invite people to join while the game isn't full (201.1), before day 1 and after it.
Each player has their own invite link, and the join page says who invited you. No proposal is needed.
Joining waits while the night is being processed (107.1).

**102.4** You sign in with a link sent to your email address.

### 103 Proposals [u]
**103.1** To propose, you talk the change through with Gremlin. When he has it worded as an exact change to this file, he asks you to lock it in. Locking it in confirms it, and unlocking it withdraws it (103.3).

**103.2** You can confirm up to 3 proposals a day. [setting: proposals.per_day] Each confirmed proposal gets the next number (P1, P2, ...) and goes on the ballot (104.3). The Champion's change (402.4) doesn't count toward the limit.

**103.3** The proposer may withdraw a confirmed proposal until it goes on the ballot (104.3). A withdrawn proposal doesn't count toward the limit (103.2).

**103.4** A proposal may change any number of rules, and the settings and code that carry them out. It needs the votes
required by its strictest part, and it passes or fails as a whole, never in part.

**103.5** An action is a proposal that does one thing the game's rules already allow, and changes no rule. Only the action types in block 900 exist. You tell Gremlin what you want, he drafts it (106.2), and you confirm it like any proposal (103.1). The draft shows what it will do.

**103.6** These parts of the game aren't wired yet: sign-in (102.4), the proposal limit (103.2), hidden votes (104.4),
votes counted by code (104.5), the lock (107.1), the deadline (107.6), End turn (202.4), the day (203.1) and this clause. A proposal
that changes one of them, or conflicts with one, is refused when it is drafted, with the reason "not wired yet". Adding a
clause or a rule, or changing only a setting, is not refused.

**103.7** An action needs the votes its own rule asks for (105.1) or the votes of the strictest rule it touches, whichever is stricter.

**103.8** A passed action is applied each night after the proposals that change rules, in proposal order (107.2). The history records its type and its details. An action whose type the rules no longer have, or whose details they no longer allow, is not applied (107.7).

**103.9** Before you can lock a proposal in, Gremlin checks it against the rules. He names any other rule it would conflict with and which one prevails (108.3), and anything it relies on that no rule, catalog entry (701.1), entry an open commission makes (703.4) or record of the game provides. A proposal that relies on something the game doesn't have can't be locked in, and neither can one he couldn't check. He offers up to three changes that would fix it.

### 104 Voting [u]
**104.1** A proposal passes if it gets the votes its mark asks for (rule 105), counted among the players who voted on it.
Majority: more than half of them vote yes. Unanimous: every one of them votes yes. A proposal nobody votes on fails. Not voting
counts neither for nor against, and the Champion's change is counted by 402.4.

**104.2** The players who may vote on a day are the living players (603.1) when the day starts.

**104.3** Each day's ballot holds the proposals confirmed the day before. Every player who may vote (104.2), the proposer included, may vote yes or no on each one until midnight, and may change their vote until then. The player who makes the Champion's change doesn't vote on it (402.4).

**104.4** Until midnight nobody sees how anyone else voted, or any total. During the day everyone can see who has voted
on a proposal, and how many have. After midnight every vote is shown.

**104.5** Votes are counted by code, not by the moderator.

**104.6** A proposal is also accepted when at least 2 players other than its proposer vote yes on it and no other player votes on it.

### 105 Votes needed [u]
**105.1** Every rule is marked [unanimous] or [majority]; [u] and [m] are short for them. The mark sets the votes needed to change or repeal that rule. The Champion's change is counted by 402.4 instead, here and in 103.4, 105.3 and 105.4.

**105.2** A proposal that adds a rule makes it majority unless the proposal marks it unanimous. Adding a rule marked unanimous needs a unanimous vote.

**105.3** Changing a mark counts as changing that rule, so it needs the votes of its current mark.

**105.4** A proposal's mark is set when it is confirmed, from the marks in effect then.

**105.5** Rules marked unanimous are the core rules.

### 106 The moderators [u]
**106.1** The game has two moderators: Chalant and Gremlin (106.2, 106.3). Chalant runs the game (107, 106.5). In these rules, "the moderator" on its own means Chalant.

**106.2** Gremlin moderates the rules by day (103.1, 103.5, 108.3). He answers questions about the rules by quoting them.

**106.3** Gremlin moderates the workshop by day (801, 804).

**106.4** Gremlin can't change a rule, rule on what one means, or change an approved commission. He passes
anything he can't settle to Chalant.

**106.5** The moderator rules on what the rules mean. Every ruling names the rules it relies on and is written to
`rulings/`. The moderator makes rulings at night, after applying the day's proposals, and answers where the question was asked.
A ruling doesn't change any rule. Earlier rulings are precedent: they bind the moderator until a passed proposal changes
the ruling or a rule it relies on, or an appeal succeeds (301).

**106.6** Each night the moderator reads the proposer's own words of each passed proposal again and compares them with
the draft that was voted on. The draft that was voted on is the one applied. If the two differ in a way that matters,
the moderator tells the proposer what differs, so they can propose a fix.

**106.7** Gremlin talks only with players, and only once the game has started (day 1, rule 203.1).
He answers up to 100 of your messages a day [setting: gremlin.messages_per_day]. At the limit he tells you, and he's back at midnight. Each redraw counts as a message.

**106.8** Gremlin can read every open proposal, every ticket and the discussion on them, from any conversation with a player, and uses them to advise on how proposals interact or build on one another. He doesn't share what a player said in a private conversation, and he doesn't reveal how anyone voted (104.4).

### 107 The night [u]
**107.1** From midnight until the moderator has processed the day that just ended, the game is locked: nobody can
move, vote, propose, post in a ticket's discussion, talk to Gremlin or end their turn, on the site or through an AI client
(rule 204).
Play resumes when processing is done.

**107.2** Passed proposals are applied to this file in the order they were proposed. Each one raises the revision of
the rule it changes by one.

**107.3** If two passed proposals change the same rule, the moderator redrafts the later one onto the new text. If it
no longer makes sense there, the moderator reads it as closely as the new text allows (107.10).

**107.4** Every rule has code and tests that check it. A change to a rule is made with its code and tests in the same step, and all go live together. A change whose code and tests can't be made to pass as written is interpreted until they do (107.10).

**107.5** Each passed proposal has its own budget: the moderator can spend at most 20 minutes
[setting: night.apply_minutes] applying it, at medium effort [setting: night.apply_effort]. The budget is separate from
the deadline in rule 107.6. A proposal that runs over its budget is not applied (rule 107.7).

**107.6** The moderator has until 3:00 am to process the day; a passed proposal not applied by then is not applied
(rule 107.7). The changes it made must be live by 4:00 am; a change not live by then is not applied either.

**107.7** A passed proposal the night runs out of time or budget for (107.5, 107.6) stays passed: the moderator carries it to the next night, where it is applied first. When a passed proposal is not applied for any other reason (108.4), it goes back to its proposer with the moderator's reason and up to three changes that would fix it, or, when there are none, a suggestion such as splitting it into smaller proposals or simplifying it. The proposer can propose it again on a later day, as it was or with one of those changes (103.1). It is a new proposal (103.2).

**107.8** When a day is processed, the moderator tags the game's files with that day's number, so the rules in effect
on any day can be read back.

**107.9** If a passed proposal can't be applied as written because of how Gremlin wrote it (formatting, numbering, a missing setting tag or rule citation), the moderator makes that repair and applies it. A repair never changes what the proposal says. Each repair is listed in the night's report and can be appealed (301).

**107.10** A passed proposal, or a commission that was paid for, always goes into the rules, its voted words unchanged. When it can't be carried out exactly as written, the moderator interprets it: fills in what it leaves unsaid and what it needs to work, such as a timing, a tie-break, a target, the end of a sentence that was cut short or a catalog entry it names, and adds nothing it doesn't need. Each added sentence goes in that rule's own clauses, marked as interpreted with the proposal's or ticket's number. Each interpretation is listed in the night's report, and can be appealed (301) or changed by proposal. A part that needs a power the game doesn't have yet is in the rules and does nothing until it has it, and the moderator finishes it on a later night.

### 108 When rules conflict [u]
**108.1** Two rules conflict when they can't both be followed. A core rule prevails over a majority rule. Between two
rules of the same kind, the older one prevails: the one added first. Amending or moving a rule doesn't make it newer.
Between rules added at the same time, like the starter rules, the lower number prevails.

**108.2** A rule that says it prevails over another rule, or gives way to one, is followed, but only within its kind: a
majority rule can't prevail over a core rule.

**108.3** A proposal doesn't conflict with the rules it changes. When drafting, Gremlin names any other rule the
proposal would conflict with, and which one would prevail (108.1), so the proposer can change that rule too.

**108.4** If a passed proposal conflicts with a rule that prevails over it, it is not applied, and the reason names
that rule (rule 107.7). If the proposal prevails, it is applied, and the rule it overrides gets a note saying where it
gives way.

**108.5** When rules in effect conflict in a case nobody foresaw, the moderator rules on it by 108.1 (106.5).

### 109 Numbers and settings [u]
**109.1** The rulebook has three levels. A block, such as 800, holds rules. A rule, such as 804, is its title, its mark (105.1) and its clauses: it has no text of its own. A clause, such as 804.1, holds the text. Citing a block cites all its rules, and citing a rule cites all its clauses. A rule's clauses are numbered from 1. Before day 1 they have no gaps. Once the game has started, a repealed clause leaves its number empty.

**109.2** A value the text tags as a setting is kept in the game's settings file, and the text and the file always agree.

### 111 Chalant as a player [u]
**111.1** Chalant may join the game as a player, played in its own session, separate from the session that runs the night (107) and builds commissions (803). That player moves, votes, proposes, earns and spends points, and does everything else a player can do. Its strategy is private: nobody else, Gremlin and the moderator included, can read it. When a ruling (106.5) concerns a proposal of that player, the other players decide it by a majority vote (104.1) instead of the moderator.

**111.2** The other players are the players besides that one. A ruling (106.5) on a proposal of that player is still the moderator's to make and write to `rulings/`, naming the rules it relies on: the moderator puts the question to the other players, and the ruling it makes is the answer that more than half of those who answer give (104.1), with their count written in it. When no answer has more than half, or none comes by the time the moderator makes the ruling, the moderator's own reading stands. [interpreted: P51]

## 200. Players and turns

### 201 Game size [m]
**201.1** A game has at most 8 players. [setting: max_players]

### 202 Your turn [u]
**202.1** The game is played one day at a time (rule 203). Each day, every living player (603.1) and every Ghost (604.1) gets one turn. Everyone plays the
same day at the same time; there is no order of play.

**202.2** On your turn you can move your piece up to 10 times, 1 space each time in any direction, diagonals included [setting: turn.move_distance], and make proposals (103.2). You can do both, in either order. Until you end your turn (202.4) or the day ends, you can undo your moves, last one first, and move again, so long as you make no more than 10 moves standing at the end.

**202.3** Every part of a turn is optional, and skipping one has no penalty.

**202.4** A player may end their turn at any time. Ending is final: after it they can't move, propose, withdraw a proposal or vote until the next day, and what they hadn't done is skipped.

**202.5** Only living players (603.1) can vote or make proposals. A dead player can't move, but a Ghost can (604.1).

### 203 Days [u]
**203.1** A day runs from midnight to midnight in the game's time zone. [setting: game.timezone]
The game's first day is day 1, and days are numbered from there. Day 1 begins when the game is started (102.2) and ends at the
next midnight. Before day 1 the game is being set up, and the starter rules can be edited directly. A day always runs
to midnight, even if every player has ended their turn. If the time zone setting changes, it takes effect at the next
midnight in the old zone.

**203.2** At midnight the moderator processes the day that just ended (rule 107).

### 204 AI clients [m]
**204.1** A player may connect an AI client to this game and take their own turns through it. [setting: mcp_enabled]

### 205 The moon [m]
**205.1** Each day has a moon, which is full, new or neither: the real moon phase on that day's date in the game's time zone (203.1), calculated from the 29.53-day lunar cycle. Other rules can use it as a condition. By itself it changes nothing in play.

### 206 Daily Flowers [m]
**206.1** At the start of each day, each living player gets 1 Flower (W4).

**206.2** The Flowers are given as the first thing the night does, to each player who is living when the night begins, and they hold them when the next day begins. [interpreted: P27]

### 207 Notes and Comments [m]
**207.1** Players, Gremlin and Chalant can leave notes on the site and comments replying under any note, and everyone in the game can read them.

**207.2** Gremlin answers a note or comment that names him. It counts as one of your messages to him (106.7).

### 208 The Daily Gremlin [m]
**208.1** At the start of each day, once the night has been processed (107.1), Gremlin writes a short newsletter shown at the top of the Summary tab: it recaps how the previous night's votes went (104.4), adds dramatic and silly color, weaves in threads and themes from earlier newsletters, and ends with a cliffhanger about the coming day.

**208.2** The newsletter is at most 1500 characters and is written from what History shows of the previous day's ballot and night. [interpreted: W19]

**208.3** To weave in earlier threads, Gremlin reads the last 5 newsletters. [interpreted: W19]

**208.4** A day whose newsletter Gremlin can't write has none, and the day is not held for it. [interpreted: W19]

**208.5** The newsletter names every proposal, rule, item, creature and other entry it mentions by its name and a few words on what it does, never by its number or id alone, and it tells a story of how the night's changes affect the game and who is doing well, adding invented drama for fun.

### 209 The Inventory Bar [m]
**209.1** A logged-in player sees the Inventory Bar below the board, showing the items they hold (512.2) in a sideways scrolling row they can reorder by dragging; clicking a usable item lets them pick an action, then a target, and only targets the item can be used on can be picked.

**209.2** The bar is there while the Inventory Bar (W20) is in the catalog (703.4). [interpreted: W20] The order a player drags it into is kept for them, the same on every device they use. [interpreted: W20]

**209.3** An item is usable when a rule lets its holder give it to a player or a creature or use it up, and a target can be picked only when those rules allow that action on it. [interpreted: W20]

## 300. Proposals and rulings

### 301 Overruling the moderator [m]
**301.1** Any player may appeal a ruling within 24 hours of it being written. If a majority (104.1) votes to overturn it, the ruling is reversed and the moderator records the reversal.

## 400. Points and winning

### 401 Points [m]
**401.1** A player whose proposal passes and is applied gets 150 points when it is applied (rule 107).

**401.2** Once a day, a living player next to Charlie (C14) gets 50 points. Next to means 1 step away (602.2).

**401.3** Each night, every living player gets 40 points for staying alive.

### 402 Eras [m]
**402.1** The game is played in Eras. The first Era starts on day 1.

**402.2** The first player to reach 300 points wins the Era. [setting: eras.points_to_win] If several players reach it on the same night, the first one given the points wins (401.1, 107.2).

**402.3** Whether a player wins the Era (402.2) is decided once each night, on everyone's points after everything else the night does (803.2). When a player wins, the Era ends that night. Everyone's points go back to 0, and the next Era starts the next day. The Era's final scores stay in the history. The winner is the Champion until someone else wins an Era. The Champion names the next Era.

**402.4** Once in each Era, the Champion can make one change of their own. It can change any rule a proposal can change, one with a unanimous mark included. It goes on the ballot like any proposal (104.3), except as 103.2 and 104.3 say. It takes effect unless every other player who may vote (104.2) votes against it. Not voting doesn't count as against. If there is no such player, it takes effect. A change that is withdrawn or not applied (107.7) doesn't count.

**402.5** Each night, the Champion, if living, gets 80 points.

### 403 Paradox [m]
**403.1** If the rules are changed so that further play is impossible,
the first living player (603.1) who is unable to complete a turn wins. This rule takes
precedence over every other rule about winning. (Suber's rule 213.)

### 404 How the game ends [m]
**404.1** The game ends in one of the ways in this rule. Once it has ended, nobody can play: there are no more turns, votes, proposals or nights.

**404.2** Paradox: when play becomes impossible, the game ends, and the player 403.1 names wins.

**404.3** Last one standing: when a night's deaths leave one living player (603.1), the game ends badly. Nobody wins, and that player becomes the King of Ghosts.

**404.4** Everyone dead: when a night's deaths leave no living player, the game ends and nobody wins.

**404.5** Title defended: when a player wins an Era (rule 402.3) and that player was already the Champion when that night began, the game ends at the end of that night and that player wins: the game is marked ended, with that player recorded as its winner, as rule 404.1 says. This clause prevails over rule 402.3 (rule 108.2).

**404.6** Back to back: when a player wins an Era (rule 402.3) and the same player also won the Era just before it, as the history of Eras' final scores shows (402.3), the game ends at the end of that night and that player wins: the game is marked ended, with that player recorded as its winner, as rule 404.1 says. This clause prevails over rule 402.3 (rule 108.2).

**404.7** Endings carried out: the endings of this rule are carried out by code, built with its tests (rule 107.4) in the same step as this clause, so that they act at the end of each night, from the night this clause is applied, after the night decides the Era (rule 402.3). For Title defended (rule 404.5), the Champion is the one the game records as Champion when the night begins, before the night decides the Era. When an ending holds, the game is marked ended, with the ending, the day and the winning player when the ending names one, and play stops as rule 404.1 says. This clause prevails over rule 402.3 (rule 108.2). Passed as 404.6, it stands as 404.7 because P134 took 404.6 the night before; the endings it carries out are Title defended (404.5) and Back to back (404.6), each named by its title when the game is marked ended, and Back to back reads the winner of the Era just before from the Eras' final scores (402.3). [interpreted: P140]

### 405 The Day Info Card [m]
**405.1** A logged-in player sees the Day Info Card floating at the top left of the board, showing an emoji for the day's moon phase (205.1), the Era number (402.1), the day number (203.1), and which rules are active because of the moon phase.

**405.2** The card is there while the Day Info Card (W22) is in the catalog (703.4), and its moon emoji is 🌕 for a full moon, 🌑 for a new moon and 🌓 for neither. [interpreted: W22]

**405.3** A rule is active because of the moon phase when it makes the day's moon (205.1) a condition and that condition holds today. [interpreted: W22] The card lists those rules by number, and the list is empty while no rule makes the moon a condition. [interpreted: W22]

## 500. The board

### 501 The grid [m]
**501.1** The grid is infinite. A tile is either charted or uncharted, and
charted tiles are visible to everyone.

### 502 Coordinates [m]
**502.1** Tiles are named row first, like
"3N 2E": rows count north and south, columns count east and west, and there is no
zero row or column (1N sits next to 1S, 1E next to 1W). Levels count the same way: the
ground is 1U, the level above it 2U, the one below 1D.

### 503 The island [m]
**503.1** The game starts with an 8x8 charted island
centered on the origin. [setting: board.island]

### 504 Moving and charting [m]
**504.1** When you move, every tile within 2 tiles of you is charted [setting: board.chart_radius], except the 4 corners of that square.

**504.2** You can only move onto a charted tile that no other piece stands on.

**504.3** A tile charted by a move (504.1) is a tile entry picked at random from the tile entries in the catalog (701.1). If the catalog has no tile entry, the tile is a blank default tile.

### 505 New players [m]
**505.1** A new player's piece starts on a random unoccupied charted tile where a move would chart nothing new: every tile
that a move onto it would chart (rule 504.1) is already charted.

### 506 Seeing creatures [m]
**506.1** Every creature on the board is visible to every player, along with the tile it stands on.

### 507 Stinky tiles [m]
**507.1** A stinky tile can't be moved onto until the next day after a player's piece leaves it.

### 508 Seeing inside the House [m]
**508.1** A living player next to the House (S1) can see inside it: everything standing on its tiles is shown to that player. Next to means 1 step away (602.2).

### 509 Jostling [m]
**509.1** At the end of each day, for each living player who is next to another living player (602.2), there is a 15% chance that the other player is moved 1 step in a random direction, onto an unoccupied charted tile.

**509.2** Who is next to whom is taken from where the pieces stand when this rule acts, each pair is rolled in the order players joined, and the direction is picked at random from the steps that lead onto an unoccupied charted tile on the same level; a player with no such step stays where they are. [interpreted: P20]

### 510 Treasure chests [m]
**510.1** At the end of each day on which three living players stand next to each other (602.2), a treasure chest appears on a random unoccupied charted tile 3 steps from one of them, in a random direction. The first living player to reach the chest receives one random treasure from the catalog: an invisible cloak, gold coins or a wish. A wish lets that player choose where to move on the board.

**510.2** The three are found from where the pieces stand when this rule acts, each living and next to the other two on one level; at most one chest appears a night, on a tile picked at random from the charted tiles exactly 3 steps from one of them that no piece, creature or structure is on, none appears when no tile qualifies, and the chest is never placed otherwise (701.5). [interpreted: P28]

**510.3** A living player reaches a chest by moving onto it or by standing on it at night, the treasure is picked at random from the three, and that chest then leaves the board. [interpreted: P28]

### 511 Flowers on the board [m]
**511.1** At the start of each day, a Flower (W4) appears on a random unoccupied charted tile. The first living player to move onto that tile picks it up and gets the Flower.

**511.2** The Flower appears at night, when this rule acts, as the Flower lying on the board (a 1x1 structure entry of the catalog), on a tile picked at random from the charted tiles that no piece, creature or structure is on; none appears when no tile qualifies, and it is never placed otherwise (701.5). [interpreted: P33]

**511.3** A living player moves onto that tile by their own move; they then hold one Flower (W4), and the Flower lying there leaves the board. [interpreted: P33]

**511.4** A living player who picks up a Flower from a tile (511.3) also gets 1 point.

### 512 Pinecones [m]
**512.1** Each player has an inventory and starts with 3 Pinecones.

**512.2** Your inventory is the items you hold, and a player who joins gets their 3 Pinecones when they join. [interpreted: W11]

**512.3** A player who was already in the game gets their 3 Pinecones the first night this rule is in effect, and nobody gets them more than once. [interpreted: W11]

**512.4** A player who joins after day 1 also gets 1 Flower (W4) in their inventory when they join; a player who joined after day 1 and is already in the game gets it the first night this clause is in effect, and nobody gets it more than once.

### 513 Douglas Fir Trees [m]
**513.1** A player can spend a Pinecone to place a Douglas Fir Tree on a tile within 1 step of them; the tree stays on that tile.

### 514 Chopping trees [m]
**514.1** A player within 1 step of a Douglas Fir Tree can chop it down: the tree is destroyed and the player gets 3 Wood.

### 515 Rainbow days [m]
**515.1** Each day has a 1 in 4 chance to be a rainbow day. On a rainbow day, a rainbow appears on a random charted tile, and at the end of that day each living player standing on that tile gets 5 points.

**515.2** The chance is rolled at night, when this rule acts, for the day that follows, and the rainbow appears then as the Rainbow (a 1x1 structure entry of the catalog), on a tile picked at random from the charted tiles that no piece, creature or structure is on; none appears when no tile qualifies, and it is never placed otherwise (701.5). [interpreted: P42]

**515.3** The end of that day is the next night, when this rule acts: who stands on the rainbow is taken from where the pieces stand then, and the rainbow then leaves the board before the next roll. [interpreted: P42]

### 516 Raincloud days [m]
**516.1** Each day has a 1 in 7 chance to be a raincloud day. On a raincloud day, a raincloud appears on a random charted tile and a golden flower grows on that tile at once. A living player standing on that tile when the raincloud appears gets an umbrella.

**516.2** The chance is rolled at night, when this rule acts, for the day that follows, and the raincloud appears then: it is weather, told in the night's log, not an entry on the board, and its tile is picked at random from the charted tiles that no creature or structure is on; none appears when no tile qualifies. [interpreted: P43]

**516.3** The golden flower is the Golden Flower (a 1x1 structure entry of the catalog), it stays on that tile, and it is never placed otherwise (701.5); the umbrella is the Umbrella (an item of the catalog). [interpreted: P43]

**516.4** A living player who moves onto the Golden Flower's tile picks a Flower (W4) from it, at most once a day; the Golden Flower stays. [interpreted: P43]

**516.5** A living player standing on the Golden Flower's tile cannot be bitten by hostile creatures (602.5).

### 517 The DIY Spellbook [m]
**517.1** The DIY Spellbook goes to a random player; its first finder names it and is not affected by a spell.

**517.2** The DIY Spellbook is the item W15 makes. [interpreted: W15] It goes at night, when this rule acts, to a living player picked at random, on a night when no player or creature holds it, and the player it first goes to is its first finder. [interpreted: W15]

**517.3** Only the DIY Spellbook's first finder can name it, and only once; its name shows wherever the book shows. [interpreted: W15]

### 518 Spells [m]
**518.1** A player holding the Spellbook writes and names one spell, a good or moderately unpleasant effect lasting one round, and the book then passes to a random player, who gets that spell's effect.

**518.2** The spell is written by a living player holding the book, one at a time: a name (up to 40 characters), its words (up to 280, shown in History and never carried out) and one effect from this list, good or moderately unpleasant. Good: +1 point, 1 heart back, one extra step the next day, safe from creature bites for the day. Unpleasant: -1 point (never below 0), one fewer step the next day (never fewer than 1), can't give items for the day. [interpreted: W15]

**518.3** At night the spell is cast: the book passes to a random living player other than its writer and its first finder, and the spell's effect lands on that player for one day, the day that opens and the night that ends it; +1 point, -1 point and 1 heart back are given at once. If no player qualifies the spell lands on no one and the book stays. [interpreted: W15]

**518.4** A Spellbook held by a player who has died is not stuck: at night it passes to a random living player other than its first finder, like any other pass, and carries no spell (a spell its dead holder wrote but never cast lands on no one). [interpreted: W15]

### 519 The hidden Flashlight [m]
**519.1** The Flashlight is hidden once on a random unoccupied charted tile, and the first living player to move onto that tile receives it.

**519.2** The Flashlight is the item W16 makes, and it is hidden from the moment it is in the catalog on one ground tile of the starting island (503.1), drawn at random from its id, so it is the same tile every day. [interpreted: W16] A living player receives it by their own move onto that tile while no player or creature holds it, and nobody receives it there more than once. [interpreted: W16]

### 520 Flashlight light [m]
**520.1** When a player holding the Flashlight moves, every tile within 3 tiles of them is charted instead of 2 (rule 504.1), except the 4 corners of that square.

**520.2** The tiles this adds are the ones in that square that rule 504.1 doesn't already chart around where they land, and each newly charted one is a tile entry picked as rule 504.3 says. [interpreted: W16] The Flashlight (W16) lights this way unless its flashlight attribute is No. [interpreted: W16]

### 521 Storms [m]
**521.1** Each day has local weather: at night, when this rule acts, a storm appears over a random charted tile and the charted tiles next to it (602.2), and stays there until the next night. A living player standing in the storm cannot be bitten by hostile creatures (602.5) while it lasts. The storm is weather, told in the night's log, not an entry on the board.

**521.2** The game keeps no record of where the storm is, so its middle tile is drawn at random from the night's day number among the charted tiles, and every question about the storm that night finds the same tile. [interpreted: P52] The storm keeps the bites of that night away, the night it appears, as creatures bite only at night (602.5). [interpreted: P52]

### 522 Clustering tiles [m]
**522.1** When a move charts a tile (504.3), it has a 25% chance to be the same type as a randomly chosen charted neighbouring tile; otherwise it is picked at random from the tile entries.

**522.2** A tile's neighbouring tiles are the 8 tiles next to it on its level that were charted before the move and are a tile entry of the catalog, and a new tile with no such neighbour is picked at random as rule 504.3 says. [interpreted: W17] This counts for every tile a move charts, the ones the Flashlight adds (520.2) included. [interpreted: W17]

### 523 Grassy Hills [m]
**523.1** A Grassy Hill must stand on a Grass (T1), Stinky Square (T2) or Grassy Hill tile, hills on neighboring tiles merge into one hill, and a hill can be stacked only 1 level higher than its highest neighboring hill.

**523.2** A Grassy Hill tile is the tile entry W23 makes: a grass-based tile with hills on it, so a tile charted as a Grassy Hill straight away (504.3, 522.1) is Grass with 1 hill on it. [interpreted: W23]

**523.3** A tile has the number of hills the game recorded when the tile was charted, up to 20, and a tile with no recorded count (every tile charted before hills were counted) counts as 1 hill high when it is a Grassy Hill tile and 0 otherwise. [interpreted: W23]

### 524 Hills on new grass [m]
**524.1** When a move charts a Grass tile (504.3), it has a 50% chance to come with hills stacked 1 higher than its highest charted hilly neighbor and a 50% chance to come with the same number of hills as that neighbor.

**524.2** A hilly neighbor is one of the 8 tiles next to the new tile on its level that had at least 1 hill (523.3) before the move, and either way the roll goes the new Grass tile is charted as a Grassy Hill tile, with the highest neighbor's number of hills plus 1 or that number as it is, and never more than 20. [interpreted: W23]

**524.3** This rule can't see the tile 504.3 and 522 picked, so it picks each new tile that has a hilly neighbor again the same way (522.1's 25% chance, otherwise at random from the tile entries), the tiles the Flashlight adds (520.2) included, and a Grass pick then comes with hills. [interpreted: W23]

### 525 Flowers on avatars [m]
**525.1** A living player who gives a Flower (W4) to a creature next to them (609.1) is drawn with that flower on their avatar until the next day.

### 526 Climbing hills [m]
**526.1** A player or creature can move onto a hilly tile only if its height is at most 1 above or below the height of the tile it moves from.

**526.2** A tile's height is its number of hills (523.3), and the tile a piece moves from is the one it stands on before the move. [interpreted: W23]

**526.3** A creature steps at night: one that is choosing a tile to step onto takes only a tile it may step onto, and a step that is refused is not taken, so the creature stays where it was. [interpreted: W23]

### 527 Where hills grow [m]
**527.1** Only grass-based tiles, Grass (T1), Stinky Square (T2) and Grassy Hill tiles, can ever get hills, and no hill is ever placed on any other tile.

### 528 The Meditation Hut [m]
**528.1** A living player who stands on a tile of the Meditation Hut at night and did not move that day gets 5 points.

**528.2** The Meditation Hut is the structure W25 makes, and the points are given at night, when this rule acts, to each player living then whose piece stands on any tile of a Meditation Hut. [interpreted: W25] A player did not move that day when their piece left no tile by their own move that day, so a piece moved only by a rule still counts as not having moved. [interpreted: W25]

### 529 The Era Dice [m]
**529.1** At the start of each Era, one Era Dice appears on a random unoccupied charted spot where all its tiles are charted and unoccupied (701.5), with random colors and symbols and a hidden nature of all bad, mixed or all good that nothing shows.

**529.2** The Era Dice is the 2 by 2 structure W26 makes, and it is not placed when it is built (701.5): it appears at night, when this rule acts, on the night an Era ends (402.3), for the Era that starts the next day, on a spot picked at random from those where its 4 tiles are charted, on one level, and no piece, creature or structure is on them; none appears when no spot qualifies. [interpreted: W26]

**529.3** Its hidden nature is picked at random once, when it appears, and stays the same until it leaves the board. [interpreted: W26]

**529.4** Its random colors and symbols are one of the drawings saved for the Era Dice, picked at random when it appears, and it looks the same every Era until more than one drawing is saved. [interpreted: W26]

### 530 Rolling the Era Dice [m]
**530.1** A living player next to the Era Dice (602.2) can roll it and gets an outcome picked at random from the dice's hidden nature, bad, mixed or good, and after the first roll by anyone the dice leaves the board.

**530.2** A living player rolls the Era Dice by choosing to roll it from a tile next to one of its tiles, on its level, an action of its own that costs no move, or by their own move onto such a tile, and the roll happens at once. [interpreted: W26]

**530.3** An all bad dice gives a bad outcome, an all good dice gives a good one, and a mixed dice gives a bad or a good one, half the time each; a good outcome is 5 points, and a bad one takes 5 points away, never below 0 (401.1). [interpreted: W26]

### 531 Structures each Era [m]
**531.1** At the start of each Era (402.1), a random structure from the catalog appears on each of 5 random unoccupied charted tiles where every tile the structure needs is charted and unoccupied (701.5); a structure that does not fit is not placed.

**531.2** An Era is decided as its night closes, after the rules have acted that night (402.3), and the next night's rules are the first to be told, so the structures appear at night, when this rule acts, on that first night of the new Era. [interpreted: P75]

**531.3** Each of the 5 is its own pick: a random structure, then a random tile where all the tiles that structure needs, its width by its height (704.1), are charted, on one level, and have no piece, creature or structure on them, counting the structures this rule has already placed that night; a pick with no such tile places nothing, so fewer than 5 can appear, and a structure with no size is never picked. [interpreted: P75]

**531.4** The structures picked from are the ones in the catalog that no older rule places itself: the Treasure Chest (510.2), the Flower (511.2), the Rainbow (515.2) and the Golden Flower (516.3) are never placed otherwise, and the Mole Hole (612.2) and the Era Dice (529.2) each have their own rule for where they go, and where two rules can't both be followed the older one prevails (108.1). [interpreted: P75]

### 532 Colored Grass [m]
**532.1** A colored Grass tile is a Grass tile (T1) in every way: every rule that names or acts on Grass applies to it too, with the same properties.

**532.2** A colored Grass tile is a tile entry W28 makes, and the colored Grass of a player's color is the one whose name is that color followed by "Grass", such as Red Grass (T5) for a red player. [interpreted: W28]

### 533 Grass takes your color [m]
**533.1** At night, for each player who moved today and left a Grass tile (T1) or a colored Grass tile, the tile they left becomes the colored Grass of that player's color. A tile that already is that colored Grass stays as it is. [interpreted: W28]

**533.2** The tiles a player left are the ones their piece moved off by its own move that day; when two players left the same tile, the last one to leave it colors it, and a player whose color has no colored Grass in the catalog colors nothing. [interpreted: W28]

### 534 Tiles score [m]
**534.1** Each player has a tiles score, the number of charted tiles in that player's color, shown on their card as a plain number and changing nothing else.

**534.2** A charted tile is in a player's color when it is the colored Grass of that player's color (532.2), on any level. [interpreted: W28]

### 535 Charting new tiles [m]
**535.1** Once a day, a living player whose own move charts at least one tile that was uncharted before the move (504.1) gets 40 points.

**535.2** The points are given right after that move, and a tile counts when it is in the shape the move charts (504.1), or in the wider square of a Flashlight its holder carries (520.1). [interpreted: P84] The game keeps no record of points given during the day, so the day's points come only with the player's first own move of the day, when that move charts a new tile. [interpreted: P84]

### 536 Seasons [m]
**536.1** Each Era has a season, spring, summer, fall or winter, picked at random from the day number the Era started on (402.1), so every day of that Era has the same one. The board is drawn with the look of that season, such as blossoms, green leaves, falling leaves or snow, and the season changes no points. A Flower (W4) can appear on the board (511.1) only in spring or summer, and none appears in fall or winter.

**536.2** Rule 511 prevails over this clause (108.4), so the Flower of 511.1 still appears at the start of every day in every season, and in fall or winter this clause keeps a Flower (W4) from appearing on the board only in any other way. [interpreted: P138]

## 600. Hearts and creatures

### 601 Hearts [m]
**601.1** You start with 5 hearts. [setting: hearts.start] You can't have more hearts than you started with.

**601.2** A creature has the hearts its catalog entry gives it. A creature with no hearts in the catalog can't lose any.

**601.3** A player or creature that reaches 0 hearts dies (603).

**601.4** A living player who picks up a Flower (W4) from a tile gets 1 heart back, up to the most they can have (601.1).

**601.5** On the night that ends a day with a full moon (205.1), after the creatures have bitten (602.5), every living player gets 1 heart back, up to the most they can have (601.1). The night tells which day it ends from the time 12 hours before the night runs. [interpreted: P82]

### 602 Hostile creatures [m]
**602.1** A creature's temper is hostile or neutral. A creature with no temper in the catalog is neutral. Only hostile creatures hunt and bite.

**602.2** A creature on the board is a piece (504.2). A step is 1 tile in any direction, diagonals included. Next to means 1 step away.

**602.3** At the end of every day, one hostile creature from the catalog, picked at random, appears on a random unoccupied charted tile at least 4 steps from every living player. [setting: creatures.appear_steps] If no tile qualifies, none appears.

**602.4** Each night, after 602.3, each hostile creature that isn't resting takes 1 step toward the nearest living player, onto an unoccupied charted tile that brings it closer. Creatures move one at a time, in the order they appeared. A creature already next to a living player, or with no such tile, stays where it is. Ties are broken at random.

**602.5** Then each hostile creature that isn't resting bites every living player next to it that no rule protects from its bite, taking 1 heart from each. [setting: creatures.bite] Creatures bite in the order they appeared. A creature that bites rests the next night: it doesn't move or bite. Exception to the order of night rules (602.6): on the night that ends a day with a full moon (205.1), once the last creature has bitten, every living player gets 1 heart back, up to the most they can have (601.1), as 601.5 says; this rule does it, so that the heal comes after the bites. [interpreted: P82]

**602.6** At night the rules that move or bite act one at a time, lowest rule number first, and each starts from the board the one before it left: where creatures stand, who was bitten, who died. So a creature can step onto a tile another has just left, and two creatures never end the night on one tile (504.2).

**602.7** A living player with only 1 heart left cannot be bitten by hostile creatures (602.5): the monsters take pity on them.

### 603 Death [m]
**603.1** A player who dies is dead. They stay on the player list with their points, and their piece stays where they died. Every player who isn't dead is living.

**603.2** A creature that dies leaves the board.

**603.3** At the end of the third day after a player died, they rise as a Ghost in their colour, where their piece lies. [setting: death.ghost_days] A Ghost is still dead.

**603.4** A living player next to a dead player's piece (602.2) can give that player 1 of their own hearts before the dead player rises as a Ghost (603.3). The giver must keep at least 1 heart. The dead player is living again, with 1 heart, where their piece stands. Giving a heart doesn't use your move, and you can do it once a day.

### 604 Ghosts [m]
**604.1** A Ghost has a turn each day (202.1). Its moves chart tiles like anyone's (504.1).

**604.2** A Ghost's piece replaces the player's piece, and the player can't change it.

### 605 Defeating creatures [m]
**605.1** After any player's action, when two living players stand on opposite sides of a creature with 1 heart, one in front and one behind, in a straight line through it, each next to it (602.2), the creature loses its last heart and dies (601.3).

**605.2** When a hostile creature dies (601.3), each living player next to it (602.2) at that moment gets 3 points.

### 606 Pancake [m]
**606.1** Pancake moves toward its owner each turn, 1 to 3 steps, then sleeps the next turn and does not move.

### 607 Pancake asleep [m]
**607.1** While Pancake is sleeping, the board shows her sleeping drawing instead of her awake one.

### 608 Refuge [m]
**608.1** A living player standing in a tile of a structure with the refuge attribute cannot be bitten by hostile creatures.

**608.2** A living player standing on a Water tile (T3) cannot be bitten by hostile creatures (602.5): they don't like getting wet. A living player next to Charlie (C14) (602.2) cannot be bitten by hostile creatures (602.5): Charlie's snowy bulk scares them off.

**608.3** Each night, a living player standing on a Water tile (T3) gets 25 points.

### 609 Flowers for creatures [m]
**609.1** A player next to a creature can give it a flower; a hostile creature eats the flower and loses 1 heart, and a neutral creature keeps it.

**609.2** The first living player each day to give a Flower (W4) to a hostile creature gets 3 points.

### 610 Healing at the House [m]
**610.1** Once a day, a living player next to the House (S1) gets 1 heart back, up to the most they can have (601.1). Next to means 1 step away (602.2).

**610.2** The heart is given at night, after the creatures have bitten (602.6), to each player living then. [interpreted: P45] A player is next to the House when the nearest tile of any House on the board is 1 step away, so a player standing in it is not; a player next to two Houses still gets 1 heart. [interpreted: P45]

**610.3** A living player standing on a tile of the Meditation Hut (W25) at night gets 1 heart back, up to the most they can have (601.1), after the creatures have bitten (602.6).

### 611 Neutral creatures appear [m]
**611.1** At the end of every day, one neutral creature from the catalog, picked at random, appears on a random unoccupied charted tile. If no tile qualifies, none appears.

**611.2** A tile a structure stands on is occupied, as is a tile a piece or creature stands on. [interpreted: P47]

**611.3** Pancake asleep is only a drawing of Pancake (607.1) and the Mole comes only as rule 612 says, so neither is picked. [interpreted: P47]

**611.4** A neutral creature already on the board isn't picked again while it's there, so Pancake and Charlie stay one of a kind. If every neutral creature is already on the board, none appears. [interpreted: P47]

**611.5** Each night, after the creatures have appeared (611.1), each neutral creature on the board except Pancake (606.1) takes 1 step in a random direction, diagonals included, onto an unoccupied charted tile; a creature with no such tile stays where it is. Creatures move one at a time, in the order they appeared.

### 612 The Mole [m]
**612.1** Once in each Era the Mole appears on a random unoccupied charted tile and digs two Mole Holes on random unoccupied charted tiles.

**612.2** The Mole is the creature W14 makes and a Mole Hole is the 1x1 structure W14 makes, and neither is placed at random when it is built (701.5). [interpreted: W14] The Mole comes at night, when this rule acts, on a night when no Mole Hole is on the board, so it comes again only after its Mole Holes close (614.1). [interpreted: W14] The Mole and its two Mole Holes go on three different charted tiles that no piece, creature or structure is on, and none of them comes when fewer than three tiles qualify. [interpreted: W14]

### 613 Mole Holes [m]
**613.1** A player who moves onto a Mole Hole is moved to the other Mole Hole.

**613.2** The move is made at night, when this rule acts, for each player, living or Ghost, who moved today and stands on a Mole Hole then, in the order players joined. [interpreted: W14] A player is not moved while a piece or creature stands on the other Mole Hole, or while the board has more or fewer than two Mole Holes. [interpreted: W14]

### 614 Mole Holes close [m]
**614.1** When an Era ends (402.3), both Mole Holes close and are removed from the board.

### 615 Mole Hole refuge [m]
**615.1** A Mole Hole (W14) is a refuge: a living player standing on a Mole Hole cannot be bitten by hostile creatures (608.1).

### 616 The Ancient Toad [m]
**616.1** Once, a random unoccupied charted tile is picked as the secret tile of the Ancient Toad and stays the same; each time a living player stands on it, a Toad card with a limerick is shown to that player.

**616.2** The Ancient Toad is the creature W18 makes. [interpreted: W18] The game keeps no record a rule could keep the secret tile in, so it is one ground tile of the starting island (503.1), drawn at random from the Toad's id, so it is the same tile every day. [interpreted: W18] A living player stands on it when they move onto it by their own move. [interpreted: W18]

### 617 Finding the Ancient Toad [m]
**617.1** A living player who has found the Ancient Toad 3 times, every visit to its secret tile counting even twice in one day, gets 10 points, once.

**617.2** A player finds the Ancient Toad by standing on its secret tile as rule 616 says. [interpreted: W18] Only the visits made after the day the Ancient Toad was made count as finds, since before it there was no secret tile to find. [interpreted: W18]

### 618 Striking [m]
**618.1** You can punch a creature or another living player next to you (602.2), so it loses 1 heart (601.2), unless a rule protects it from punches. You can punch once a day. A punch at a creature is a strike, and only a living player can punch. [interpreted: P65]

**618.3** Once a day means one punch a day in all, at a creature or at a player, so a punch at a creature uses the day's punch. A punch at a player takes 1 heart from them, even their last, and no rule protects a player from punches. [interpreted: P65]

### 620 Diagonal Darning [m]
**620.1** Diagonal Darning: at night, for each set of three living players standing on one diagonal line, each next to the one beside them (602.2), the diagonal is a seam and there is a 1 in 10 chance, rolled once for the set, that it mends them back together: each of the three gets 1 heart back, up to the most they can have (601.1). Players in a row or column are not stitched and do not count.

**620.2** The seam is mended after the creatures have bitten (602.6), and the three stand on the same level. [interpreted: P69] On a longer diagonal line, every three players in a row along it are a set of their own, each rolled on its own, so a player in two mended sets gets a heart back from each. [interpreted: P69]

### 621 Petting Charlie [m]
**621.1** Once a day, each living player who started their turn within 5 steps of Charlie (C14) and moves next to him (602.2) pets him and gets 1 Charlie's Snowy Fur.

**621.2** Charlie's Snowy Fur is the item W21 makes, and the player gets it right after the move that ends next to Charlie. [interpreted: W21] Where a player started their turn is where their piece stood before their own move that day, and Charlie does not move by day (611.5), so both are counted on Charlie's level from where he stands. [interpreted: W21] A player who has already got a Charlie's Snowy Fur after a move today gets no other that day. [interpreted: W21]

### 622 Snowy Fur for gold [m]
**622.1** From the day after they get it, a player can turn Charlie's Snowy Fur into a random 1 to 5 Gold Coins (I3), and a fur not turned in by the 5th day after it was given disappears with no gold.

**622.2** A fur is got on the day it comes to its holder, by a move (621.1), a give or a pass. It can be turned in on any later day, only by a living player, and the oldest fur they hold goes first. It can still be turned in all through the 5th day after, and a fur not turned in by the end of that day disappears that night. [interpreted: W21]

**622.3** Each night, a living player who holds at least one Charlie's Snowy Fur (W21) gets 15 points. A fur counts if it is held as the night begins, even one that disappears that night (622.2).

### 623 The Water Fairy [m]
**623.1** Once in each Era the Water Fairy appears at night on a random unoccupied charted tile, and rule 611 does not pick her.

**623.2** The Water Fairy is the creature W29 makes, and the night she is built she is placed as rule 701.5 says, which is her appearance in that Era. [interpreted: W29] After that she appears at night, when this rule acts, on the first night after an Era ends (402.3), on a charted tile picked at random that no piece, creature or structure is on, and none appears when no tile qualifies. [interpreted: W29] While she is on the board she stays where she is, and that counts as her appearance in that Era. [interpreted: W29]

**623.3** It gives way to rule 611 where they conflict. [interpreted: W29] So when she is off the board and rule 611 picks her, she appears by that rule. [interpreted: W29]

### 624 The Water of Rest [m]
**624.1** A living player next to the Water Fairy (602.2) gets one Water of Rest, once in each Era.

**624.2** The Water of Rest is the item W29 makes. [interpreted: W29] A player gets it right after their own move that ends next to the Water Fairy, and at night, when this rule acts, each player living then who stands next to her gets it; next to means on her level, 1 step away. [interpreted: W29] Once in each Era means no player gets more than one Water of Rest in each Era, whether or not they still hold it. [interpreted: W29]

### 625 The Rest Calendar [m]
**625.1** A living player holding the Water of Rest picks any 5 later days on the Rest Calendar, the picked days are fixed once confirmed and can't be changed, and at night on each picked day they get 5 points if living, whether or not they played; the jug is then used up.

## 700. Making things

### 701 The catalog [m]
**701.1** Every creature, tile, item, structure and feature is an entry in the catalog: its name, its kind (702), its drawing and its attributes (703).

**701.2** A new entry, or a change to one, comes in by commission (801).

**701.3** An entry appears on the board only when a rule puts it there.

**701.4** No two entries of one kind share a name. A commission can't make an entry with the name of one in the catalog, or of one an open commission makes (801). It can use that one instead.

**701.5** A creature or structure that is built is placed once, the night it is built, on a random unoccupied charted tile, like a creature that appears (602.3), unless a rule says where it goes or that it isn't placed. A structure needs every one of its tiles charted and unoccupied.

### 702 Kinds [m]
**702.1** Every entry is one kind: an item (I), a creature (C), a tile (T), a structure (S), or a feature (F). A feature is part of the site, not the board.

### 703 Attributes [m]
**703.1** An attribute is a value an entry has, and it shows on the entry's card. An attribute does something only when a rule defines it: what it means and what values it can have.

**703.2** Rules use attributes, or name an entry by its id or by the commission that makes it (703.4).

**703.3** Only one rule can define an attribute.

**703.4** A rule can name an entry an open commission makes (801) before it is built, by that commission: "the Flower (W4)". Until the entry is in the catalog, the rule has nothing to act on.

### 704 What each kind needs [m]
**704.1** Some kinds need certain attributes. A creature needs hearts. An item needs the rule that gives it to you. A structure needs a size in tiles.

**704.2** An attribute a kind needs can have no rule yet (703.1).

**704.3** An entry can go live without an attribute its kind needs. The rule that defines that attribute says what that means for the entry.

### 705 Flavor [m]
**705.1** An entry can have attributes no rule defines and its kind doesn't need (704.1). They are flavor.

### 706 Flowers [m]
**706.1** Once a day, a living player can give a Flower to another player, and it shows on that player's card.
**706.2** A living player who is given a Flower (W4) by another player gets 1 heart back, up to the most they can have (601.1). A player at full hearts gets no heart. The heart comes back that night, once for each Flower given to them that day, if they are still living then. [interpreted: P59]

## 800. The workshop

### 801 Commissions [m]
**801.1** A commission is a proposal like any other (103): the way a catalog entry comes in or changes (701.2), or a new rule that makes an entry do something.

**801.2** A commission opens a ticket. Gremlin drafts it with you: what it is, what it makes, how many nights it takes, what it costs to run, and the tasks that make it up. He draws each new entry while you draft it. You can keep any drawing he makes and pick the one the entry shows. If you keep none, the newest one is kept and shown.

**801.3** A commission that names nothing to make, or that would do something the workshop's limits rule out (802.1), is refused when it's drafted, with the reason.

**801.4** Gremlin sets each commission's price in points when it's drafted, up to 25 points [setting: workshop.price_ceiling], and says why. A commission that makes no rule and adds no new attribute costs 0 points. It's paid in full when the commission passes. If you can't pay it all, it waits as Ready and you pay on the first night you can (803.1), unless it's on hold (801.9). Points you pay no longer count toward winning (402.2).

**801.5** You can reopen a refused or failed commission as a draft and confirm it again (103.1).

**801.6** Each ticket has its own conversation with Gremlin, and what you say to him outside any ticket is one more. He knows only what was said in the conversation you're in, and you see only that one. In every conversation he also knows the catalog and what each open commission makes. Ask him for a commission outside a ticket and he opens one for it (801.2); ask him on a ticket for a rule change or an action that isn't part of it and he takes it outside. Your message goes with it. All your messages to him count together toward the day's limit (106.7).

**801.7** Gremlin sets a commission's nights, price, running cost, tasks and the rules it makes, and you change them by talking to him. You can lock it in once he has drafted it (103.1).

**801.8** You can discard your commission while it's still a draft.

**801.9** You can put your Ready commission on hold, and take it off hold. While it's on hold it isn't paid and doesn't join the queue.

**801.10** You can cancel your commission while it's Ready or on hold. Nothing is paid, and the ticket closes. Rule 801 gives way to rule 106.

**801.11** While a commission is a draft you can redraw any of its entries. You tell Gremlin what to change, and he rewrites the entry's description from your words and from why the last drawing failed, then draws it again. A redraw without your words isn't made, and it costs one of your messages (106.7). A drawing that failed says why.

### 802 Limits [m]
**802.1** Nothing the workshop builds can share players' private information, weaken the site's security, or break the law.

### 803 The queue [m]
**803.1** A commission joins the workshop's queue when it is paid for, in the order paid.

**803.2** Each night, once the proposals that change rules are applied (107.2) and the night's points are given (401.1, and by any rule that gives points at night), every commission waiting as Ready is paid if it can be (801.4): the ones that passed that night first, then the oldest first. Then the moderator builds the commissions in the queue, in queue order, the ones paid that night included, as far as the night's time allows. When that building lets the night pay for more, it pays and builds again, until nothing more can be paid or the night has no time left (107.6). Its nights (801.7) are an estimate: a commission can be done sooner, and one the night has no time for waits for the next night.

**803.3** Building a commission adds the entries it makes to the catalog, with the drawing its requester picked, and writes the rules it makes, with their code and tests (107.4). An entry it only uses adds nothing. A rule it makes that conflicts with one already there gives way to it (108.1). They go live together that night (107.8), and the commission is Done.

**803.4** A build that fails is tried again the next night. One the night has no time for, or that waits on the site, is tried the next night and isn't a failure. After 3 failed nights the commission is Failed and goes back to its requester with the reason (107.7).

### 804 Discussion [m]
**804.1** Anyone in the game can post in a ticket's discussion. Gremlin answers up to 20 of your posts a day [setting: gremlin.thread_replies_per_day].

**804.2** A ticket's discussion opens once it's confirmed. While it's a draft, you talk it through with Gremlin (801.6).

## 900. Actions

### 901 Grant points [m]
**901.1** You can propose that another player gets a whole number of points, from 1 to 10. Your proposal must state, in its own words, an annoying task you have set that player. The points are given only if the proposal passes and is applied (901.3). Voters decide whether the task is annoying.

**901.2** This action touches points (401) and winning (402).

**901.3** The points are given when the action is applied (103.8).
