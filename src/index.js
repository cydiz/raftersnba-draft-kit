/**
 * raftersnba-draft-kit — Offline companion library for Rafters NBA (Draft Dawg's 5-pack card draft)
 * Companion site: https://raftersnba.app/
 * Independent MIT-licensed offline utility. Unaffiliated with Draft Dawg, the NBA, its teams, or players.
 */

export const POSITIONS = Object.freeze(['PG', 'SG', 'SF', 'PF', 'C']);

export const TIERS = Object.freeze(['Bronze', 'Silver', 'Gold', 'Legend', 'Rafters']);

export const TIER_WEIGHT = Object.freeze({
  Bronze: 1,
  Silver: 2,
  Gold: 3,
  Legend: 4,
  Rafters: 5,
});

export const LADDER_SIZE = 184;
export const TOP_STREAK_CUTOFF = 25;
export const PACK_COUNT = 5;
export const CARDS_PER_PACK = 5;
export const RAFTERS_TIER_POOL_SIZE = 15;

/**
 * Standard adjacent dual-position bridge pairs observed in NBA card drafts.
 * Keeping interior positions (SG, SF, PF) open preserves two adjacent bridges each,
 * while PG and C connect to one adjacent bridge each.
 */
export const DUAL_POSITION_BRIDGES = Object.freeze([
  ['PG', 'SG'],
  ['SG', 'SF'],
  ['SF', 'PF'],
  ['PF', 'C'],
]);

export const RAFTERS_GAMES_CATALOG = Object.freeze([
  {
    id: 'draft-dawg',
    name: "Draft Dawg's Rafters (Rafters NBA)",
    ladderSize: 184,
    modeSummary: 'Five-pack basketball card draft with instant replay, one re-roll per run, Top-25 Hot Streak, and Challenge a Friend links.',
    guideUrl: 'https://raftersnba.app/',
    comparisonUrl: 'https://raftersnba.app/rafters-games#draft',
    clues: ['184', 'draft dawg', 'start a run', 'run it back', 'hot streak', 'challenge a friend', 'rafters tier', 'top 25'],
  },
  {
    id: 'raftersnba-com',
    name: 'RaftersNBA.com (Daily & Unlimited Card Draft)',
    ladderSize: 150,
    modeSummary: 'Separate independently built browser card draft featuring a Daily Run countdown and Unlimited mode on a 150-team ladder.',
    guideUrl: 'https://raftersnba.app/rafters-games#daily',
    comparisonUrl: 'https://raftersnba.app/rafters-games#daily',
    clues: ['150', 'daily run', 'daily timer', 'daily countdown', 'raftersnba.com'],
  },
  {
    id: 'rafters-steam',
    name: 'Rafters on Steam (Heartvale Basketball Association)',
    ladderSize: 30,
    modeSummary: 'Front-office basketball franchise management game with 30 fictional clubs, payrolls, trades, and multi-season ownership goals.',
    guideUrl: 'https://raftersnba.app/rafters-games#steam',
    comparisonUrl: 'https://raftersnba.app/rafters-games#steam',
    clues: ['30', 'steam', 'heartvale', 'payroll', 'franchise', 'owner', 'trades', 'playrafters'],
  },
  {
    id: 'rafters-hq',
    name: 'Rafters HQ (Multi-Sport Live Scores & Stats)',
    ladderSize: null,
    modeSummary: 'Sports coverage hub for NBA, NFL, MLB, and NHL with live scores, standings, player comparisons, news, and sports trivia.',
    guideUrl: 'https://raftersnba.app/rafters-games#stats',
    comparisonUrl: 'https://raftersnba.app/rafters-games#stats',
    clues: ['live', 'scores', 'standings', 'nfl', 'mlb', 'nhl', 'raftershq', 'trivia'],
  },
]);

export function normalizePosition(pos) {
  if (typeof pos !== 'string') return null;
  const upper = pos.trim().toUpperCase();
  return POSITIONS.includes(upper) ? upper : null;
}

export function normalizeTier(tier) {
  if (typeof tier !== 'string') return null;
  const trimmed = tier.trim().toLowerCase();
  const match = TIERS.find((t) => t.toLowerCase() === trimmed);
  return match || null;
}

export function parsePositionTags(tags) {
  const raw = Array.isArray(tags)
    ? tags
    : typeof tags === 'string'
      ? tags.split(/[\s,/|+-]+/).filter(Boolean)
      : [];

  if (raw.length === 0) {
    throw new Error('Card must declare at least one eligible position (PG, SG, SF, PF, C, or ANY).');
  }

  if (raw.length === 1 && String(raw[0]).trim().toUpperCase() === 'ANY') {
    return [...POSITIONS];
  }

  const out = [];
  for (const item of raw) {
    const norm = normalizePosition(item);
    if (!norm) {
      throw new Error(`Invalid position tag "${item}". Expected PG, SG, SF, PF, C, or ANY.`);
    }
    if (!out.includes(norm)) out.push(norm);
  }
  return out;
}

/**
 * Compute how many of the 4 standard adjacent dual-position bridges remain usable
 * given a set of open positions. A bridge [a, b] is usable if at least one of a or b is open;
 * it offers full dual-slot flexibility if BOTH a and b are open.
 */
export function measureOpenFlexibility(openPositions) {
  const openSet = new Set(openPositions);
  let usableBridges = 0;
  let dualOptionBridges = 0;
  const openBridgeLabels = [];

  for (const [a, b] of DUAL_POSITION_BRIDGES) {
    const aOpen = openSet.has(a);
    const bOpen = openSet.has(b);
    if (aOpen || bOpen) {
      usableBridges += 1;
      openBridgeLabels.push(`${a}/${b}`);
    }
    if (aOpen && bOpen) {
      dualOptionBridges += 1;
    }
  }

  return {
    openSlots: POSITIONS.filter((p) => openSet.has(p)),
    usableBridges,
    dualOptionBridges,
    openBridgeLabels,
  };
}

/**
 * Analyze a pack of cards against currently filled positions.
 * Returns playable vs locked cards, per-slot flexibility outcomes for dual-position cards,
 * and a transparent re-roll recommendation.
 */
export function analyzePack({ filledPositions = [], cards = [], packNumber = 1, rerollAvailable = true }) {
  if (!Number.isInteger(packNumber) || packNumber < 1 || packNumber > PACK_COUNT) {
    throw new Error(`packNumber must be an integer between 1 and ${PACK_COUNT}.`);
  }
  if (!Array.isArray(cards) || cards.length === 0 || cards.length > CARDS_PER_PACK) {
    throw new Error(`cards must be an array of 1 to ${CARDS_PER_PACK} cards.`);
  }

  const filledSet = new Set();
  for (const pos of filledPositions) {
    const norm = normalizePosition(pos);
    if (!norm) {
      throw new Error(`Invalid filled position "${pos}". Expected PG, SG, SF, PF, or C.`);
    }
    filledSet.add(norm);
  }

  const expectedFilled = packNumber - 1;
  const openPositions = POSITIONS.filter((p) => !filledSet.has(p));

  const evaluatedCards = cards.map((card, idx) => {
    if (!card || typeof card !== 'object') {
      throw new Error(`Card at index ${idx} must be an object.`);
    }
    const mystery = Boolean(card.mystery);
    const name = typeof card.name === 'string' && card.name.trim()
      ? card.name.trim()
      : mystery
        ? 'Mystery Card'
        : null;
    if (!name) {
      throw new Error(`Card at index ${idx} requires a non-empty name (or mystery: true).`);
    }

    let tier = null;
    if (!mystery) {
      tier = normalizeTier(card.tier);
      if (!tier) {
        throw new Error(`Card "${name}" has invalid tier "${card.tier}". Expected ${TIERS.join(', ')}.`);
      }
    } else if (card.tier) {
      tier = normalizeTier(card.tier);
    }

    const eligiblePositions = parsePositionTags(card.positions);
    const openEligible = eligiblePositions.filter((p) => !filledSet.has(p));
    const locked = openEligible.length === 0;

    const slotOptions = openEligible.map((slot) => {
      const remainingOpen = openPositions.filter((p) => p !== slot);
      const flex = measureOpenFlexibility(remainingOpen);
      return {
        slot,
        remainingOpen: flex.openSlots,
        usableBridges: flex.usableBridges,
        dualOptionBridges: flex.dualOptionBridges,
        openBridgeLabels: flex.openBridgeLabels,
      };
    });

    // Sort slot options by most usable bridges first, then most dual-option bridges, then standard order
    slotOptions.sort((a, b) => {
      if (b.usableBridges !== a.usableBridges) return b.usableBridges - a.usableBridges;
      if (b.dualOptionBridges !== a.dualOptionBridges) return b.dualOptionBridges - a.dualOptionBridges;
      return POSITIONS.indexOf(a.slot) - POSITIONS.indexOf(b.slot);
    });

    return {
      name,
      mystery,
      tier,
      tierWeight: tier ? TIER_WEIGHT[tier] : null,
      eligiblePositions,
      openEligible,
      locked,
      recommendedSlot: slotOptions.length > 0 ? slotOptions[0].slot : null,
      slotOptions,
    };
  });

  const playable = evaluatedCards.filter((c) => !c.locked);
  const locked = evaluatedCards.filter((c) => c.locked);
  const playableKnown = playable.filter((c) => !c.mystery);
  const playableMystery = playable.filter((c) => c.mystery);
  const bestKnownTierWeight = playableKnown.reduce((max, c) => Math.max(max, c.tierWeight || 0), 0);
  const bestKnownTier = bestKnownTierWeight > 0 ? TIERS[bestKnownTierWeight - 1] : null;

  let rerollAdvice;
  if (!rerollAvailable) {
    rerollAdvice = {
      action: 'unavailable',
      reason: 'Re-roll already spent for this five-pack run. Pick the best eligible card.',
    };
  } else if (playable.length === 0) {
    rerollAdvice = {
      action: 'reroll',
      reason: 'All cards in this pack are locked out by filled positions. Use your re-roll immediately.',
    };
  } else if (playableKnown.length === 0 && playableMystery.length > 0) {
    rerollAdvice = {
      action: packNumber >= 4 ? 'consider-reroll' : 'reroll',
      reason:
        packNumber >= 4
          ? 'Only a mystery card fits your open slot(s). Late-pack mystery odds improve, or you can spend your re-roll for five fresh cards.'
          : 'Only a mystery card fits your open slots. Spending the re-roll avoids an early blind pick.',
    };
  } else if (bestKnownTierWeight <= 1 && packNumber >= 4) {
    rerollAdvice = {
      action: 'reroll',
      reason: `Best playable known card in pack ${packNumber} is Bronze. Spending your re-roll now maximizes upside with ${openPositions.length} slot(s) left.`,
    };
  } else if (bestKnownTierWeight <= 2 && packNumber === PACK_COUNT) {
    rerollAdvice = {
      action: 'consider-reroll',
      reason: 'Pack 5 is your last chance to use the run re-roll. Consider re-rolling if you want higher upside than a Silver finisher.',
    };
  } else {
    rerollAdvice = {
      action: 'save',
      reason: `You have a playable ${bestKnownTier} option (${playableKnown.length} known playable card${playableKnown.length === 1 ? '' : 's'}). Save your single re-roll for a tighter late pack.`,
    };
  }

  return {
    packNumber,
    expectedFilledMismatch: filledSet.size !== expectedFilled,
    filledPositions: POSITIONS.filter((p) => filledSet.has(p)),
    openPositions,
    playableCount: playable.length,
    lockedCount: locked.length,
    bestKnownTier,
    rerollAdvice,
    cards: evaluatedCards,
  };
}

/**
 * Validate and summarize a completed 5-player Draft Dawg Rafters run against the 184-team ladder.
 */
export function evaluateRun(run) {
  if (!run || typeof run !== 'object') {
    throw new Error('Run must be an object with lineup and rank.');
  }
  const label = typeof run.label === 'string' && run.label.trim() ? run.label.trim() : 'Untitled Run';
  const rank = run.rank;
  if (!Number.isInteger(rank) || rank < 1 || rank > LADDER_SIZE) {
    throw new Error(`Rank must be an integer between 1 and ${LADDER_SIZE} (received ${JSON.stringify(rank)}).`);
  }

  if (!run.lineup || typeof run.lineup !== 'object') {
    throw new Error('Run must include a lineup object with PG, SG, SF, PF, and C.');
  }

  const normalizedLineup = {};
  const tierCounts = { Bronze: 0, Silver: 0, Gold: 0, Legend: 0, Rafters: 0 };
  let tierIndexSum = 0;

  for (const pos of POSITIONS) {
    const entry = run.lineup[pos];
    if (!entry || typeof entry !== 'object') {
      throw new Error(`Missing required lineup slot: ${pos}.`);
    }
    const player = typeof entry.player === 'string' ? entry.player.trim() : '';
    if (!player) {
      throw new Error(`Lineup slot ${pos} requires a non-empty player name.`);
    }
    const tier = normalizeTier(entry.tier);
    if (!tier) {
      throw new Error(`Lineup slot ${pos} (${player}) has invalid tier "${entry.tier}". Expected ${TIERS.join(', ')}.`);
    }
    normalizedLineup[pos] = {
      player,
      tier,
      tierWeight: TIER_WEIGHT[tier],
      mysteryPick: Boolean(entry.mysteryPick),
    };
    tierCounts[tier] += 1;
    tierIndexSum += TIER_WEIGHT[tier];
  }

  const rerollUsed = Boolean(run.rerollUsed);
  const percentile = Number((((LADDER_SIZE - rank) / (LADDER_SIZE - 1)) * 100).toFixed(1));
  const top25HotStreak = rank <= TOP_STREAK_CUTOFF;
  const finishBand =
    rank === 1
      ? 'Champs (#1)'
      : rank <= 25
        ? 'Top 25 (Hot Streak)'
        : rank <= 60
          ? 'Contender'
          : rank <= 110
            ? 'Playoff Field'
            : 'The Lottery';

  const shareSummary = `Draft Dawg Rafters · #${rank}/${LADDER_SIZE} (${percentile}th pct) · ${POSITIONS.map((p) => `${p}: ${normalizedLineup[p].player}`).join(', ')}`;

  return {
    label,
    rank,
    ladderSize: LADDER_SIZE,
    percentile,
    top25HotStreak,
    finishBand,
    rerollUsed,
    tierCounts,
    tierIndexSum,
    tierIndexMax: PACK_COUNT * TIER_WEIGHT.Rafters,
    lineup: normalizedLineup,
    shareSummary,
    disclaimer:
      'Observational tier summary only. Draft Dawg calculates official ranks from hidden peak, career, and era ratings.',
  };
}

/**
 * Compare Run A against Run B on the 184-team Draft Dawg ladder.
 * Signed rankDelta = A.rank - B.rank.
 * Because rank #1 is best, a NEGATIVE rankDelta means Run A finished higher than Run B.
 */
export function compareRuns(runA, runB) {
  const a = evaluateRun(runA);
  const b = evaluateRun(runB);

  const rankDelta = a.rank - b.rank; // A - B: negative => A is better (smaller rank number)
  const percentileDelta = Number((a.percentile - b.percentile).toFixed(1)); // A - B: positive => A is better
  const tierIndexDelta = a.tierIndexSum - b.tierIndexSum; // A - B

  let winner;
  let summary;
  if (rankDelta < 0) {
    winner = 'A';
    summary = `${a.label} (#${a.rank}) finished ${Math.abs(rankDelta)} spot${Math.abs(rankDelta) === 1 ? '' : 's'} ahead of ${b.label} (#${b.rank}) on the 184-team ladder (A - B = ${rankDelta}).`;
  } else if (rankDelta > 0) {
    winner = 'B';
    summary = `${b.label} (#${b.rank}) finished ${rankDelta} spot${rankDelta === 1 ? '' : 's'} ahead of ${a.label} (#${a.rank}) on the 184-team ladder (A - B = +${rankDelta}).`;
  } else {
    winner = 'tie';
    const sameRoster = POSITIONS.every((p) => a.lineup[p].player === b.lineup[p].player);
    summary = sameRoster
      ? `Exact tie at #${a.rank} / ${LADDER_SIZE} with identical lineups (A - B = 0).`
      : `Tie on ladder rank at #${a.rank} / ${LADDER_SIZE} with different lineups (A - B = 0; observational tier-index diff A - B = ${tierIndexDelta >= 0 ? `+${tierIndexDelta}` : tierIndexDelta}).`;
  }

  const slotDiff = POSITIONS.map((pos) => ({
    position: pos,
    runAPlayer: a.lineup[pos].player,
    runATier: a.lineup[pos].tier,
    runBPlayer: b.lineup[pos].player,
    runBTier: b.lineup[pos].tier,
    tierWeightDelta: a.lineup[pos].tierWeight - b.lineup[pos].tierWeight,
  }));

  return {
    comparisonOrder: 'A - B (negative rankDelta means Run A ranked higher on the 1-184 ladder)',
    winner,
    rankDelta,
    percentileDelta,
    tierIndexDelta,
    summary,
    runA: a,
    runB: b,
    slotDiff,
  };
}

/**
 * Identify which Rafters basketball site matches a user's screen clue.
 */
export function identifyRaftersGame(clue) {
  if (typeof clue !== 'string' || !clue.trim()) {
    throw new Error('Provide a non-empty clue such as "184", "150", "30", "daily", "steam", or "live".');
  }
  const needle = clue.trim().toLowerCase();
  const matches = RAFTERS_GAMES_CATALOG.filter((game) => {
    if (game.id === needle) return true;
    if (game.ladderSize !== null && String(game.ladderSize) === needle) return true;
    return game.clues.some((c) => needle.includes(c) || c.includes(needle));
  });

  return {
    clue: clue.trim(),
    matchedCount: matches.length,
    matches,
    comparisonGuideUrl: 'https://raftersnba.app/rafters-games',
  };
}

function escapeCsvCell(value) {
  const s = String(value ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

/**
 * Export one or more evaluated runs to RFC-4180 CSV.
 */
export function exportRunsCsv(runs) {
  if (!Array.isArray(runs) || runs.length === 0) {
    throw new Error('exportRunsCsv requires a non-empty array of runs.');
  }
  const evaluated = runs.map((r) => (r && r.shareSummary ? r : evaluateRun(r)));
  const header = [
    'Label',
    'Rank',
    'LadderSize',
    'Percentile',
    'Top25HotStreak',
    'FinishBand',
    'RerollUsed',
    'TierIndexSum',
    'PG',
    'PG_Tier',
    'SG',
    'SG_Tier',
    'SF',
    'SF_Tier',
    'PF',
    'PF_Tier',
    'C',
    'C_Tier',
  ];

  const rows = evaluated.map((r) => [
    r.label,
    r.rank,
    r.ladderSize,
    r.percentile,
    r.top25HotStreak ? 'yes' : 'no',
    r.finishBand,
    r.rerollUsed ? 'yes' : 'no',
    r.tierIndexSum,
    r.lineup.PG.player,
    r.lineup.PG.tier,
    r.lineup.SG.player,
    r.lineup.SG.tier,
    r.lineup.SF.player,
    r.lineup.SF.tier,
    r.lineup.PF.player,
    r.lineup.PF.tier,
    r.lineup.C.player,
    r.lineup.C.tier,
  ]);

  return [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n') + '\n';
}
