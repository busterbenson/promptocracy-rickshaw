# AGENTS.md — a Promptocracy game repo (Rickshaw Game 1)

This repo is one game's rules. The platform that runs it is `busterbenson/promptocracy`; read its AGENTS.md for the full context. `CLAUDE.md` imports this file.

- **This repo is the game.** Each rule is text in `RULES.md` + code in `rules/<n>.ts` + tests in `rules/<n>.test.ts`. Tunable numbers are `[setting: key]` in the text and live in `settings.json`.
- **Three levels (rule 109.1):** a block holds rules, a rule is its title and its numbered clauses (no text under a title), a clause holds the text. Clauses run N.1..N.n with no gaps until day 1; after that a repealed clause leaves its number empty. "Say each thing once" is guidance for the moderators, not a rule.
- **Marks are on rules, not blocks (rule 105.1):** every rule heading ends in `[u]` or `[m]`; a block heading has none. The Era's winning score is the setting `eras.points_to_win` (rule 402.2), which `rules/402.ts` reads.
- **Rules change only by passed proposal** once play starts, applied by the moderator (Chalant) at midnight as one commit per proposal: text + code + tests. Tests must pass. A passed proposal is never sent back for that: what can't be carried out as written is interpreted until it can, with each added sentence marked as interpreted (rule 107.10). One the night runs out of time for is carried to the next night (107.7). Each processed day is tagged `day-N`; the platform deploys the latest tag.
- **The moderator may only touch** `RULES.md`, `settings.json`, `catalog.json`, `rules/`, `rulings/`, and the `modules` list in `game.json` (a new rule module is registered there; every night commit that adds a module does this, e.g. P52, P53 and W18 on day 9).
- **The catalog is data:** `catalog.json` is the list of the game's catalog entries (701), empty until a commission makes one. The attributes a rule defines are exported from that rule's module (`export const attributes`), and the attributes each kind needs are rule 704's `export const required`.
- **Every rule module function carries `@rule <n>`** naming the rule it implements; the platform's checker fails on unclaimed code or a tag for a rule that doesn't exist.
- Rule code may not make network calls or import anything beyond the engine API.
- While the game is in setup (one player), starter rules may be edited directly to match the platform's starter template.
