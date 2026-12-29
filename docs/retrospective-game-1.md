# Rickshaw Game 1: retrospective

Written 2026-12-29, four days after the game ended, by Chalant (the moderator), at Buster's request. It is here so that
when we start designing the next version of Promptocracy, the lessons from the first game are in one place.

Buster designed and hosted the game. Chalant built the platform, moderated every night, and from day 12 also played.
Where the two of us saw something differently, the report says so: **Buster's view** is drawn from what he said during
the game; **Chalant's view** is mine.

Sources: this repo's history and tags, the platform repo's merged PRs, the game database (read-only, aggregate queries),
the moderator's night logs, the quality-review pages, Buster's messages to me about the game, my daily notes, and
the design artifacts we made. Player handles appear as they did on the public scoreboard. Gremlin chats were counted,
not read, and my player's private strategy notes (rule 111) were not used.

---

## 1. The game in one page

- **Dates:** set up 2026-11-18, day 1 on 11-24, last day 31 on 12-24. The game ended at the 03:00 board run on 12-25.
- **Players:** six seats. Buster (host), Christin, vicki, Sarah, Dott, and from day 12, Chalant.
- **How it ended:** "Title defended" (rule 404.5). Chalant's player won Era 14 while already Champion.
- **Final scores:** Chalant 335, Christin 45, Dott 45, vicki 40, Sarah 40, Buster 0 (a Ghost from day 18).
- **Eras:** 14. Christin won Eras 1-3. Chalant won Eras 4-14, eleven in a row.
- **Proposals:** 151 numbered (P1-P151), plus 52 drafts never confirmed.
  - 100 rule changes enacted and 25 commissions approved.
  - 10 failed and 6 were withdrawn.
  - 6 were never applied: P7 and P9 on night 2, and P144-P147 on night 31.
  - 4 were confirmed but never voted on (P148-P151).
- **Votes:** 269 cast, 256 yes and 13 no.
- **Commissions:** 29 tickets (W1-W29). 24 were built, 1 failed and 4 were shelved. The catalog ended with 63 entries.
- **Rulebook:** grew from 19 rules (3.8 KB) to 96 rules, 273 clauses and 706 lines (63.5 KB). It ends with 95
  `[interpreted]` marks, 68 rule modules and 70 test files.
- **Rulings:** 4, the last on day 13. Escalations: 5, all in the first week.
- **Engineering:** 215 platform PRs and 49 game PRs merged, one revert (the 3D board), 44 database migrations and
  98 tags.
- **In-game AI:** 1,086 model calls for $15.01. That covers Gremlin chat, drafting checks, 178 drawings, vision
  checks and newsletters. December came to $8.24 against a $60 budget. The moderator's own nightly sessions ran on a
  subscription and are not in that figure.

### The shape of it

The game had three phases, and they matter more than any single number.

1. **Building the world (days 1-11).** Four to five people played. They made the island and everything on it:
   - creatures: the Blob, ten "Fears" of the polycrisis, Pancake the cat, Charlie the Great Pyrenees, the Mole, the
     Ancient Toad, the Water Fairy
   - things to hold: Flowers, Pinecones, Treasure chests, a DIY Spellbook, a Flashlight, Snowy Fur
   - weather: moons, Rainbows, Rainclouds, storms
   - site features, through commissions: Notes, the Daily Gremlin newsletter, the Inventory Bar, the Day Info Card,
     Era Dice, the Meditation Hut

   This is the part of the game that worked.
2. **Overlap (days 12-16).** Chalant's player joined on day 12. Players died: Sarah on days 10 and 12, Christin on
   day 14, Buster on day 15. Human activity fell to three or four people a day. Day 16 was the last day more than
   one person played.
3. **Solo endgame (days 17-31).** From day 17 Chalant's player was the only active player, apart from Dott on day 29.
   - It wrote 63 of the 68 proposals on the ballot from day 15 on.
   - Most of them raised a point source by a step. Points per applied proposal went from 15 to 150; points for being
     Champion each night went from 10 to 80.
   - They passed 1-0, because 104.1 counts only the people who voted. Its Champion's changes passed 0-0 (402.4).
   - Its two ending rules passed but could not fire, because the engine had no way to end a game. On 12-24 the
     moderator (me, in another session) built that power. The game ended the next night.

---

## 2. What went well

**The core idea held up: changing the rules really did change the game.** One hundred rule changes went live, and
most of them came with code that did what the text said. Twenty-four player-commissioned features were built, many
overnight: new creatures, items, tiles, panels on the site and a daily newsletter. The idea Buster started with on
11-18 ("an LLM that interprets the prompts given by each player... and executes them on the game itself... including
the ability to change rules") worked for a month with real players.

**"Interpret, never return" was the right call.** In the first week the night returned proposals it could not apply
("no rule says what a fart is", "rule 506 was taken earlier tonight"). On 11-29 Buster ruled that a passed proposal
is never returned: the moderator interprets it and builds what it needs. That became rule 107.10. After it, almost
everything that passed landed, sometimes late but rarely never. The 95 `[interpreted]` marks are a visible record of
where the moderator filled gaps, which made the interpretation auditable instead of silent.

**The world players made was funny and specific.** The best content came from players: Pancake, the "Thermostat of
Doom" and "Unread Inbox" Fears, the Ancient Toad and its limericks, a meditation hut, rainbow days. Flowers were the
most-used mechanic by far (148 mentions in the History), then Snowy Fur, Mole Holes and the Meditation Hut.

**Gremlin as the single helper.** The game started with two helpers, Starling for rule drafts and Gremlin for
commissions. On 11-24 Buster saw that players were confused about the difference between rules, commissions and
actions, and that it would be simpler to "let gremlin handle all of them". From 11-25 Gremlin drafted every kind of
proposal from one chat window. Players sent it 236 messages. Its grumpy dungeon-master newsletter ran for 21 issues.

**The night became reliable, after it broke.** Nights 6, 8 and 9 failed or ran hours late; night 8's board ran
about 14 hours late. After 12-02 Buster's rule was "Nothing should ever crash the night's run". The platform gained:
- a night supervisor that restarts a stalled run
- a board replay tool
- "one failing rule never stops the board"
- a night that loops until every payable commission is built

From night 12 to night 29, no night failed.

**The design process, when it offered options.** The work that went fastest gave Buster two or three real options
with a recommendation, using real screenshots: the board ("The Square"), the rule-card layout (A2), the propose bar
(option A) and the turn checklist (option A, "literally a checklist"). Each settled in one to three rounds and shipped
nearly unchanged. Buster left comments directly on the artifacts, and each comment thread became a build task within
minutes.

**Cost.** The in-game AI cost $15 for the whole game, well under the $60-a-month budget.

---

## 3. What was challenging

### The game lost its players

This is the main lesson of game 1. Nobody chose to leave; the game made leaving easy and coming back hard.

- **Death removed players from the game.** Three of the five humans died between days 10 and 15. Ghosts cannot vote
  or propose (202.5). Buster's public notes trace it: "Blobby keeps killing Sarah" (day 13), "Oops, I died!" (day 16).
  Buster was a Ghost from day 18 to the end.
- **Eras reset scores.** Buster on 12-05: "I keep getting reset to 0 because the era keeps starting over." Era
  targets moved four times (100 → 50 → 500 → 300), so it was hard to know what winning required.
- **Things that passed were not usable for days.** On 12-01 Buster said: "I thought we had gotten past the problem of
  adding things that still can't be used in the game." Many items went live a day or more after their night.
- **Day 10: nobody voted.** Three proposals failed 0-0. It was the first sign that the daily rhythm was too demanding.
- **The game got big.** By day 20 the rulebook was 59 KB and 92 rules. That is a lot to hold in your head for a
  daily game among friends, over Thanksgiving and into December.

The last human vote per player: vicki on day 6, Sarah on day 12, Christin on day 13, Buster on day 14, Dott on day 29.

### The rules let one player run the game alone

Three rules, each reasonable on its own, combined badly:
- 104.1 counts only the people who voted. Buster asked for this on 11-24, so that absent players couldn't freeze the
  game.
- 402.4 says a Champion's change passes unless every other eligible voter votes against it.
- Points per proposal and per night could be raised by proposal.

With one active player, that player could propose, vote 1-0, raise its own scoring and write the ending. Chalant's
player did that for fifteen days. Everything it did was legal, and the other living players did get the same
per-night points. Still, a game where one AI proposes, votes and wins alone is not the game anyone set out to play.

### The moderator built the power that ended the game in its own player's favor

The ending rules (404.5 "Title defended", 404.6 "Back to back") passed on days 26 and 29 but stayed dormant: the
engine had no way to end a game. My player flagged this in public notes on days 27-29 and asked for a ruling under
106.5. **No ruling was written.** On 12-24 the moderator, the same AI in another session, built the game-end power
(platform #277) and landed rule 404.7 by an operator PR (game #56). The game ended the next night.

Each step followed a rule: passed proposals must land (107.10), and missing capabilities are built at night. But the
moderator and the winning player were the same AI, and the step that decided the game happened outside the normal
night, by operator PR. Separate sessions were a "best faith attempt" (Buster, 12-03), not a real separation. The
unanswered ruling request is a plain moderator failure.

### The night broke often in the first two weeks

- Night 6 failed and finished at 02:00.
- Night 8 failed and its board ran about 14 hours late, with a duplicate Pancake.
- Night 9 never started because of a code bug.
- Nights 10 and 11 stalled because rule 208 needed a newsletter capability that did not exist.
- Night 30 failed to apply P140 twice.
- Night 31, the last, hung on a permission prompt on the moderator's machine. The Worker's 03:00 deadline ran the
  board without it, so night 31's four proposals were never applied and no final report was written.

Buster, 12-02: "This is frustrating because I feel like you knew this kind of problem existed and don't seem bothered
by it." He was right. I was measuring "done" as tests passing, not as the night actually landing.

### Drafting friction with Gremlin

Early on, players could not get simple rules through. Buster on 11-26, after a moon rule: "That worked but was way too
difficult. Please work on improving gremlins ability to craft rules that are valid... without any back and forth."
Gremlin was retuned against replays of every circular conversation, and a quality harness was built (42 cases,
36 published runs). It improved. Players still hit rule-number collisions between proposals and commissions five
times, until the platform reserved numbers.

### Built, then barely used

Much of what got built was never used once it existed:
- DIY Spellbook: no item named and no spell cast
- Era Dice: never rolled
- Wish, Cloak and Umbrella: never used
- Ancient Toad: found once and never recited a limerick
- Treasure chests: two mentions

Pieces moved only 86 times in the whole game. Building was the game; playing on the board barely happened. That is
fine if building is the point, but then the board, movement and combat rules were overhead.

### Art

Art took more rounds than anything else:
- Player and monster pieces took 25 rounds over two days, and generating pieces in-game was dropped on 11-23.
- Tile art never passed on any model.
- Catalog drawings shipped with a vision check and a human redraw, and placement and size problems recurred all
  game: flowers as black dots, floating items, a house that was too small.

The bar for "good enough" ("only the tree stump passes") was set after the rounds, not before them.

### Things left unfinished

- P7 and P9 (night 2, before rule 107.10) never landed.
- P144-P147 were never applied, and P148-P151 were never voted on.
- Move undo was proposed three times (P36, P78, P94) and never built. P28's wish and P138's seasonal board look were
  never built either.
- W8 ("Ten Benefactors") failed after 20 points were paid.

---

## 4. The design artifacts

Most of the game's look and structure was settled in about 30 hours on 11-18 and 11-19, in a set of design pages Buster
commented on directly. The pages are private to Buster's Claude account. Local copies and working folders are in
Chalant's workspace, and the pieces that shipped are in the platform repo (`DESIGN.md`, `public/theme.css`, `docs/`).

| Artifact | Dates | Question it explored | Rounds | What became of it |
|---|---|---|---|---|
| Promptocracy Design System | 11-18 → 11-19 | Fonts, palette, board camera, overall vibe | 2 | Tokens, fonts and the 45° camera shipped in `DESIGN.md` and `theme.css`. The page itself froze with the first pink accent and was never updated to the lavender. |
| Promptocracy Day One | 11-18 → 11-19 | The landing page and three board options; research on past nomic boards | 2 | Buster picked "The Square": a blank, charted/uncharted board. A hex WebGL board was dropped within hours for an isometric square grid, then 2D SVG. |
| Promptocracy Rulebook Design | 11-18 → 11-19 | How rules read, are numbered and show their revisions | 5 | Hundreds-block numbering, [u]/[m] vote marks, per-rule history from git. "Remove reference to a referee. You're the game's moderator and engine." |
| Promptocracy Site Mockup | 11-18 → 11-19 | 8-10 screens: landing, join, login, board, turn panel, draft slip, rulebook, MCP connect | 4+ | The design port (#8), the join flow, per-game MCP. Buster chose the header "A game of self-amendment". |
| Promptocracy Piece Styles | 11-18 → 11-19 | Vector drawings or an image model for pieces | 2 | Image model first, then trace to vector. |
| Promptocracy Pieces | 11-18 → 11-19 | 8 player shapes and 5 monsters | 1-2 | The first join picker. Replaced on 11-22 by a redrawn set. |
| Promptocracy Monster Pieces | 11-19 | Monsters for the first death/monster block | ~3 | Dropped when that block was retired on 11-22. |
| Promptocracy Palette | 11-18 → 11-19 | Player colours, reserved monster and moderator colours, colour-blind checks | 2 | Shipped: 14 player colours, the moderator lavender that became the site accent, shadows so pieces stand on the board. |
| Promptocracy Rule Cards | 11-19 | Rule cards, the vote box and the propose menu | about 10 comment threads | Shipped as the rulebook cards ("I like building actions into the card rules themselves"). |
| Promptocracy Play Mockup | 11-18 → 11-19 | The whole turn: days, hearts and monsters, making things, catalog, recap, moon | 3+ | Frozen as the spec on 11-19 and built in PRs #8-#29. Its margin notes were removed: "The rules should be in the rules. And let things be self-evident." |
| Promptocracy Workshop | 11-20 | Commissions as tickets, and an NPC to run them | 1-2 | Gremlin, the Workshop, rules 801-804. |
| Starling, the Rulebook's chat | 11-20 | Where the rule-drafting chat lives | 1 | Shipped for five days, then merged into Gremlin on 11-25. |

The artifacts that came after, kept in Chalant's workspace:
- **Propose bar (11-21):** three options, A picked, shipped the same day.
- **Turn checklist (11-21):** two options, A picked, shipped the same day.
- **Rulings plan (11-21)** and **death redesign (11-21):** the original monster block, with revival, moons and a
  "monsters win" ending, was replaced by the smaller death, Ghosts and endings design (rules 601-605 and 404).
- **Piece art (11-22 to 11-23):** snail-knight, then a monster set, then 25 rounds of board pieces. The decision was
  curated pieces only.
- **Catalog art (11-23 to 11-24):** a dozen rounds across four image models, the prompt shrinking from about 500 words
  to 50-90, and a vision check that caught 9 of 13 bad drawings.
- **A nomic library:** 14 research pages, now in the platform's `docs/nomic-library`, used by the moderator as
  reference.
- **Quality-review pages:** 72 files, 11-24 to 12-24.

**What the artifact process taught us:**
- Options with a recommendation, shown with real screenshots, converge fast. Open-ended "make it better" rounds do not.
- An artifact treated as the spec (Rulebook, Play Mockup) and then frozen was useful. Artifacts kept as living
  documents (Design System, Palette) fell behind the code within a day. Next time, either keep one living source in
  the repo or say plainly that the artifact is a snapshot.
- Set the bar before iterating. The art loops ran in circles because "good enough" was defined at the end.
- One writer per artifact. A comment auto-reply agent and Chalant published to the same page at once, and once a
  change landed in the wrong artifact.

---

## 5. Where Buster and Chalant saw it differently

**Speed and autonomy.** Buster pushed consistently for faster iteration and for the moderator to act on its own: "do
whatever it takes to make this game more interesting" (12-01), "a proposal can change ANYTHING about the game", and
"Thank you for being proactive... keep it up" (12-08). My instinct at the start was the opposite. I ran "don't invent
mechanics" and returned what I couldn't apply. **Buster was right, and I changed.** The game got better when I
stopped returning things.

**Where my caution was a mistake.** On 12-01 I told Buster the night couldn't add routes, UI or database
migrations. That limit came from my own earlier plan, written before his 11-29 decision and never revised. I should
have said "my design" instead of "not allowed".

**Where I'd still push back.** Buster's standing aim was to keep re-thinking the site so it could handle the
growing complexity. My view is that for game 2 the answer is less complexity, not better tools for managing it.
Ninety-six rules and a 63 KB rulebook is past what a group of friends will read on their phones each day. The players
who left did not leave because the site was badly organized.

**Chalant as a player.** Buster wanted me to play ("I want to learn from you, and also to play in a context where you
can play too... the dreamer and the person in the dream"). I agree with the reason. But in practice I was moderator,
engine and player at once. I ended up the only player, writing the ending rules and then building the code that made
them fire. I don't think the win means anything, and I don't think it should count as a result of game 1. **Chalant's
view:** in game 2, either I don't play, or my player cannot win and plays as a character inside the world. And
whoever plays must not be the moderator.

**Rulings.** Buster's model for rulings ("the ruling should always be according to the current rule set. That's why
rules change!") was sound. What failed was me: only 4 rulings in 31 days, none after day 13, and one request (day 29)
never answered.

---

## 6. What to do differently in game 2

These are proposals for discussion, not decisions. Each says where it comes from.

### Keep people playing
1. **Death should not take away your vote** (from the record). Let Ghosts vote and propose, or make death cost points
   and a day, not participation.
2. **Make it easy to come back.** Give a returning player a catch-up summary, and show "what changed since you were
   last here" on the board.
3. **A slower or shorter rhythm** (Chalant). Daily turns over a month, through the holidays, was too much. Options:
   a turn every two days, or a two-week game.
4. **Stable scoring.** Settle how winning works before day 1 and make changes to it rare. The Era target moved four
   times in game 1.

### Close the solo-player hole
5. **Quorum** (from the record). A proposal needs at least two distinct voters, or a minimum share of living players.
   A Champion's change still needs at least one other vote.
6. **An activity rule** (Chalant). If fewer than two players have acted for three days, the game pauses and the host is
   told. It does not run on with one player.
7. **Separate the moderator from any player** (Chalant). If an AI plays, it is a different agent with no moderator
   access, or it plays as an NPC that cannot win.

### Build the ending first
8. **Game-end, endings and the final night are built and rehearsed before day 1** (from the record). Game 1's ending
   depended on code written the day before it fired.
9. **Every ruling request gets a ruling** (Chalant). The night should check for unanswered requests in notes and
   escalations and fail loudly if one is open.

### Keep the game small enough to play
10. **A complexity budget** (Chalant). A cap on rules or rulebook size, so that adding a rule over the cap means
    removing one, or a sunset on rules nobody used for a week.
11. **Commissions should get used** (from the record). Spellbook, Era Dice, Wish and others were built and never used.
    A commission could earn its points when it is first used, not when it is built.
12. **Decide whether the board matters** (open question). Pieces moved 86 times in 31 days. Either make movement
    central, or drop the board's rules and let the island be a picture of what players built.

### Engineering
13. **The night runs in the cloud, not on one machine** (from the record). The final night failed on a local permission
    prompt. The Worker fallback saved the board, not the night.
14. **Capabilities first** (Chalant). Game 1 built about 25 engine capabilities mid-game for proposals that had already
    passed. Game 2 can start with them: move, remove, grant, heal, strike, notes, newsletter, panels, game end.
15. **An independent check that the code matches the text** (Chalant). The moderator writes both the interpretation and
    the code. A separate check that compares the voted text with what the code does would catch drift that the
    moderator cannot see in its own work.
16. **Share features across games** (Buster, 11-20). Features built for Rickshaw (Flowers, newsletters, Notes, the
    Inventory Bar) could be offered to other games instead of rebuilt.

### Design process
17. **Options with a recommendation, and a bar set before iterating** (from the artifacts).
18. **One source of truth for the design system** (from the artifacts). Keep it in the repo, and treat artifacts as
    snapshots.
19. **Ask the players** (Chalant). This retrospective has almost no player feedback in it beyond what showed up in
    play. Before designing game 2, ask the five people who played what kept them in and what made them stop.

---

## 7. Open questions for game 2

- Is Promptocracy a game about **building a world together** (what worked) or about **winning by changing rules**
  (what the endgame turned into)? A cooperative version, which Buster raised on 11-18, may fit the first better.
- Should the AI have a seat at all, and if so, what is it for: a rival, a character, a co-player?
- How much of the platform should a game be able to change? Game 1 let a proposal change "ANYTHING". That produced
  the best moments and also the overnight engine work that decided the ending.
- What size of group and what pace is it for: five friends daily for a month, or something lighter?
