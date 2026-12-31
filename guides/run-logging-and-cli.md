# Offline CLI, CSV Run Logging & Troubleshooting

`raftersnba-draft-kit` works completely offline in Node.js 20+ or as a static Progressive Web App in your browser. It makes zero network requests and stores nothing on remote servers.

## Validating & Comparing Runs

Every Draft Dawg Rafters run fills five slots (`PG`, `SG`, `SF`, `PF`, `C`) and produces an integer rank from `1` to `184` (where `#1` is best).

### Signed Comparison Convention (`A - B`)

When running `compareRuns(runA, runB)` or `raftersnba-kit compare runA.json runB.json`:

- `rankDelta = runA.rank - runB.rank`
- **Negative `rankDelta`** (for example `-109` when A is `#19` and B is `#128`) means **Run A finished higher** on the 184-team ladder.
- **Positive `rankDelta`** means **Run B finished higher**.
- **`rankDelta === 0`** reports a **tie on ladder rank**, while still breaking out position-by-position roster differences and observational tier-index deltas.

### Example CSV Export

```bash
node bin/raftersnba-kit.js csv examples/run-walkthrough.json examples/run-top25.json > runs.csv
```

The exported CSV includes `Label`, `Rank`, `LadderSize`, `Percentile`, `Top25HotStreak`, `FinishBand`, `RerollUsed`, `TierIndexSum`, and all five starting positions with card tiers.

## Common Issues & Fixes

| Issue | Likely Cause | Fix |
| --- | --- | --- |
| Embedded game stays blank on [raftersnba.app](https://raftersnba.app/#play) | Browser blocks third-party session storage inside iframes | Click the direct Draft Dawg link beneath the player to open in a dedicated tab. |
| Game looks cramped on mobile | Small viewport inside article layout | Tap **Fullscreen** below the player, then press the bottom-corner collapse icon to return. |
| Guest picks disappeared after signing in | Draft Dawg does not retroactively transfer guest runs | Sign in to Draft Dawg *before* selecting **Start a run**. |
| CLI rejects a run with exit code `1` | Rank outside `1..184`, non-integer rank, missing position slot, or misspelled tier | Verify rank is an integer `1..184` and tiers use `Bronze`, `Silver`, `Gold`, `Legend`, or `Rafters`. |
| Want to report a guide mistake | Position tag or UI wording changed in Draft Dawg | Submit a correction via [raftersnba.app/contact](https://raftersnba.app/contact) with the player name, tag, and open slots. |

Read more about how the guide verifies gameplay at [raftersnba.app/about](https://raftersnba.app/about).
