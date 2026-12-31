# Position Flexibility, Lockout Math & Re-Roll Timing

The biggest reason strong Rafters NBA drafts stall in Pack 4 or Pack 5 is **position lockout** — pulling a Legend or Rafters card whose only eligible positions are already filled. For the full interactive rules reference, see [How to Play Rafters NBA](https://raftersnba.app/how-to-play).

## Why Dual-Position Placement Matters

Most two-position NBA cards connect adjacent slots along four bridges:

- `PG / SG`
- `SG / SF`
- `SF / PF`
- `PF / C`

Notice that **interior slots (`SG`, `SF`, `PF`) participate in two bridges each**, while outer slots (`PG`, `C`) participate in only one.

### Concrete Example: Pack 2 After Taking a Point Guard

Suppose you already locked in `PG` in Pack 1, and Pack 2 gives you a strong `SG/SF` wing:

- **Option 1 — Place at `SG`:** Open slots become `{SF, PF, C}`. The `PG/SG` bridge is now **completely dead** (only 3 bridges remain usable: `SG/SF`, `SF/PF`, `PF/C`). Every future `PG/SG` combo guard is locked out.
- **Option 2 — Place at `SF`:** Open slots become `{SG, PF, C}`. **All 4 bridges remain usable** (`PG/SG` via `SG`, `SG/SF` via `SG`, `SF/PF` via `PF`, `PF/C` via `PF`/`C`). The trade-off is giving up the ability to draft a pure `SF`-only card later.

You can check any pack decision offline using the CLI:

```bash
node bin/raftersnba-kit.js pack examples/pack-1-opening.json
```

## Five Card Tiers vs. Hidden Ratings

Draft Dawg displays five card tiers:

1. **Bronze**
2. **Silver**
3. **Gold**
4. **Legend**
5. **Rafters** (only 15 players in the highest tier)

Tiers give a fast visual read on player strength, while Draft Dawg's actual 184-team ladder rank relies on hidden ratings reflecting peak seasons, awards, career resume, and era adjustments. Always compare tiers **only among eligible cards** — a locked-out Rafters card contributes nothing.

## When to Spend Your Single Re-Roll

You receive **one re-roll per five-pack run**, and it replaces all five cards in the current pack (including any card you were considering).

- **Save early:** If Packs 1–3 give you a solid Silver/Gold/Legend card with a clean position fit, hold your re-roll.
- **Use for lockouts or Pack 4–5 rescues:** With only 1 or 2 slots remaining, the risk of seeing 3–4 locked cards spikes. Saving the re-roll for Pack 4 or Pack 5 gives you five fresh draws when your roster is tightest.
- **Mystery cards:** You commit to a Mystery card *before* seeing the name, though its tag tells you whether it fits a specific position or **Any** slot. Odds improve in later packs, and if you pass on a Mystery card, Draft Dawg reveals who was behind it.

## Play & Compare

Try applying bridge-preserving placements in your next run at [raftersnba.app](https://raftersnba.app/#play), and log two runs side-by-side with `raftersnba-kit compare` to track how often you reach the **Top 25** Hot Streak tier.
