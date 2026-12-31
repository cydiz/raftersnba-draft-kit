# Comparing the Four Rafters Basketball Sites (184 vs 150 vs 30 vs Live)

Several unrelated basketball websites and games share the name **Rafters**. If a friend sends you a screenshot or score and it doesn't match what you see on screen, check the number next to the rank or the interface clues below. Full online comparison: [Which Rafters NBA Game?](https://raftersnba.app/rafters-games)

## Quick Clue Table

| Screen Clue | Game / Site | What It Actually Is | Where to Read More |
| --- | --- | --- | --- |
| **Rank out of 184** | **Draft Dawg's Rafters** (`raftersnba.app` / `draftdawg.app/rafters`) | Five-pack NBA card draft; instant replay (*Run It Back*), 1 re-roll per run, Top-25 Hot Streak, and *Challenge a Friend* same-pack links. | [Play & Guide on raftersnba.app](https://raftersnba.app/) |
| **Rank out of 150 / Daily countdown** | **RaftersNBA.com** | Separate independently built card draft with a shared *Daily Run* reset and an *Unlimited* mode on a 150-team ladder. | [Daily vs Draft Dawg notes](https://raftersnba.app/rafters-games#daily) |
| **30 fictional clubs / Payroll** | **Rafters on Steam** (`playrafters.com`) | Multi-season basketball front-office management sim set in the fictional Heartvale Basketball Association. | [Steam Franchise notes](https://raftersnba.app/rafters-games#steam) |
| **Live scores & multi-sport nav** | **Rafters HQ** (`raftershq.com`) | Live scores, standings, player stat comparisons, news, and trivia across NBA, NFL, MLB, and NHL. | [Rafters HQ notes](https://raftersnba.app/rafters-games#stats) |

## Why `.app` and `.com` Show Different Ranks

- **`raftersnba.app`** is an independent fan guide that embeds **Draft Dawg's Rafters** (184-team ladder, instant replay, Top-25 Hot Streak, Challenge a Friend links).
- **`raftersnba.com`** is a separate card draft with its own card pool, ratings, Daily Run mode, and 150-team ladder.
- Streaks do **not** cross between the two sites: finishing a Draft Dawg run on `raftersnba.app` will not extend a daily streak on `raftersnba.com`.

## How to Compare Scores Fairly With Friends

1. Confirm you both played **Draft Dawg's Rafters (184-team ladder)**.
2. After Pack 5, click **Challenge a Friend** inside the game recap to send a link that deals the exact same five packs (one attempt each).
3. Include the host, ladder size, and finish in your message — for example:
   `Draft Dawg Rafters · #128/184 · PG: Doug Collins, SG: Joe Johnson, SF: Vince Carter, PF: Anthony Davis, C: Andre Drummond`

You can also identify a screenshot clue offline with the CLI:

```bash
node bin/raftersnba-kit.js identify 184
node bin/raftersnba-kit.js identify 150
node bin/raftersnba-kit.js identify steam
node bin/raftersnba-kit.js identify live
```
