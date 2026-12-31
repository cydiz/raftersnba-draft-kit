# Rafters NBA Draft Kit (`raftersnba-draft-kit`)

An independent, MIT-licensed, zero-dependency offline companion toolkit, interactive browser PWA, Node.js CLI, and player guide collection for **Rafters NBA** — the five-pack basketball card draft game by Draft Dawg, playable and documented at [raftersnba.app](https://raftersnba.app/).

> **Independence & Scope Notice:** This repository contains only original offline tools, examples, and player guides. It is **not** an official Draft Dawg or NBA SDK, does **not** include main site source code or Draft Dawg's game files, makes **no** network calls, and does **not** claim access to Draft Dawg's hidden player rating formula.

## Quick Links

- **Play Rafters NBA & Fan Guide:** [https://raftersnba.app/](https://raftersnba.app/)
- **Step-by-Step Draft Guide (Positions, Re-rolls & Tiers):** [https://raftersnba.app/how-to-play](https://raftersnba.app/how-to-play)
- **Which Rafters Game? (184 vs 150 vs 30 vs Live):** [https://raftersnba.app/rafters-games](https://raftersnba.app/rafters-games)
- **About & Verification Notes:** [https://raftersnba.app/about](https://raftersnba.app/about)
- **Live Offline Companion Web App (GitHub Pages PWA):** [https://cydiz.github.io/raftersnba-draft-kit/](https://cydiz.github.io/raftersnba-draft-kit/)
- **Hugging Face Static Space:** [https://huggingface.co/spaces/lizhan2026/raftersnba-draft-kit](https://huggingface.co/spaces/lizhan2026/raftersnba-draft-kit) ([Direct App](https://lizhan2026-raftersnba-draft-kit.static.hf.space/))
- **Notion Player Tutorial Center:** [Rafters NBA Player Tutorial Center](https://frequent-option-c81.notion.site/Rafters-NBA-Player-Tutorial-Center-Five-Pack-Card-Draft-Guide-184-Team-Ladder-4470d247536b81f3b9eaeaa7bcf1ae07)
- **Interactive Tool & Free Offline ZIP Downloads:** [itch.io (Tools · Free)](https://cydiz.itch.io/raftersnba-draft-kit) · [Gumroad ($0+)](https://cnbroar.gumroad.com/l/raftersnba-draft-kit) · [GitHub Release v1.0.0](https://github.com/cydiz/raftersnba-draft-kit/releases/tag/v1.0.0)
- **Player Guides & Quick Sandboxes:** [Google Sites Guide](https://sites.google.com/view/rafters-nba-guide) · [Blogger Guide](https://raftersnbaguide.blogspot.com/) · [Telegraph Complete Guide](https://telegra.ph/Rafters-NBA-Complete-Guide-Five-Pack-Card-Draft-Rules-Position-Flexibility--184-Team-Ladder-12-31) · [Public Gist](https://gist.github.com/cydiz/20e0792c97877b645409ec9ed128e751) · [JSFiddle](https://jsfiddle.net/mLac3jdu/) · [Liveweave](https://liveweave.com/n1U8lB)

## What This Companion Kit Does

When playing [Rafters NBA](https://raftersnba.app/) (Draft Dawg's five-pack card draft), every run asks you to open five packs of five cards, fill one slot each for **PG, SG, SF, PF, and C**, decide when to spend your single **re-roll**, and finish as close to **#1 out of 184 historic NBA teams** as possible (with consecutive **Top-25** finishes building a Hot Streak).

This offline kit gives players three practical tools:

1. **Position Flexibility & Lockout Planner (`pack`)** — Checks which cards in a pack are eligible vs locked out by earlier picks, compares remaining dual-position bridges (`PG/SG`, `SG/SF`, `SF/PF`, `PF/C`) for two-position cards, and gives transparent re-roll guidance.
2. **184-Team Ladder Run Evaluator & Comparator (`eval` / `compare` / `csv`)** — Validates completed 5-player runs (`rank` integer `1..184`, valid tiers `Bronze`–`Rafters`), calculates exact 184-team percentile `((184 - rank) / 183) * 100` and Top-25 Hot Streak status, compares **Run A vs Run B** with explicit signed delta (`A - B`, where negative means Run A finished higher), and exports clean RFC-4180 CSV.
3. **Which Rafters Game? Identifier (`identify`)** — Distinguishes Draft Dawg's 184-team Rafters (`raftersnba.app`) from RaftersNBA.com's 150-team daily/unlimited draft, Rafters on Steam's 30-club front-office game, and Rafters HQ's live sports stats.

## Free Conditions & Limitations

- **100% Free & Offline:** No login, no API keys, no telemetry, no dependencies (Node.js 20+ or any modern browser).
- **Observational Tier Summary Only:** Draft Dawg computes official rankings from hidden peak-season, award, career, and era ratings. This kit tracks your official finished rank (`1..184`) and summarizes your card tiers (`Bronze` through `Rafters`) for personal logging — it cannot predict Draft Dawg's hidden score.
- **Play the Actual Game:** Open [Rafters NBA](https://raftersnba.app/#play) to play Draft Dawg's five-pack card draft free in your browser (desktop or mobile, guest play or Draft Dawg account sign-in).

## Start With a Guide

1. [Getting Started: Opening Five Packs & Controls](./guides/getting-started.md)
2. [Position Flexibility, Lockout Math & Re-Roll Timing](./guides/position-flexibility.md)
3. [Comparing the Four Rafters Basketball Sites (184 vs 150 vs 30 vs Live)](./guides/rafters-games-comparison.md)
4. [Offline CLI, CSV Run Logging & Troubleshooting](./guides/run-logging-and-cli.md)

## Installation & Quick CLI Usage

> **Package Status:** npm registry publishing is pending CLI authentication (`npm publish` not yet completed). Until published to the npm registry, clone this repository or install from the verified GitHub Release tarball.

```bash
git clone https://github.com/cydiz/raftersnba-draft-kit.git
cd raftersnba-draft-kit
npm test
```

Run the CLI directly with Node.js 20+:

```bash
# 1. Analyze an opening pack for position flexibility and re-roll advice
node bin/raftersnba-kit.js pack examples/pack-1-opening.json

# 2. Evaluate the walkthrough run from raftersnba.app (#128 / 184)
node bin/raftersnba-kit.js eval examples/run-walkthrough.json

# 3. Compare Run A (#19) vs Run B (#128) — negative rankDelta means A ranked higher
node bin/raftersnba-kit.js compare examples/run-top25.json examples/run-walkthrough.json

# 4. Export validated runs to RFC-4180 CSV
node bin/raftersnba-kit.js csv examples/run-walkthrough.json examples/run-top25.json

# 5. Identify which Rafters game a screenshot belongs to
node bin/raftersnba-kit.js identify 184
```

### JavaScript / ESM Usage

```js
import { analyzePack, compareRuns, evaluateRun, exportRunsCsv, identifyRaftersGame } from './src/index.js';

const summary = evaluateRun({
  label: 'Walkthrough Run',
  rank: 128,
  rerollUsed: false,
  lineup: {
    PG: { player: 'Doug Collins', tier: 'Silver' },
    SG: { player: 'Joe Johnson', tier: 'Silver' },
    SF: { player: 'Vince Carter', tier: 'Gold' },
    PF: { player: 'Anthony Davis', tier: 'Legend' },
    C: { player: 'Andre Drummond', tier: 'Silver' },
  },
});

console.log(summary.shareSummary);
// Draft Dawg Rafters · #128/184 (30.6th pct) · PG: Doug Collins, SG: Joe Johnson, SF: Vince Carter, PF: Anthony Davis, C: Andre Drummond
```

## Troubleshooting

- **Game screen stays blank or looks small on phone/desktop:** Use the **Fullscreen** button beneath the player on [raftersnba.app](https://raftersnba.app/#play), or open the direct Draft Dawg link if your browser blocks third-party session storage inside embeds.
- **Guest runs didn't save to collection:** Draft Dawg requires signing in *before* starting a run to keep card collection, best rank, and history; completed guest runs do not transfer afterward.
- **CLI exits with code `1` or `2`:** Exit code `2` indicates missing/unknown CLI arguments; exit code `1` indicates invalid JSON, out-of-range rank (must be integer `1..184`), missing lineup slot (`PG`/`SG`/`SF`/`PF`/`C`), or invalid card tier.

## License

[MIT License](./LICENSE) — applies solely to the original offline toolkit, browser companion app, CLI, tests, and documentation in this repository. Rafters is created and operated by Draft Dawg; NBA team and player names belong to their respective owners.
