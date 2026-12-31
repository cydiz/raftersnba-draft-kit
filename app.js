(() => {
  const POSITIONS = ['PG', 'SG', 'SF', 'PF', 'C'];
  const TIERS = ['Bronze', 'Silver', 'Gold', 'Legend', 'Rafters'];
  const TIER_WEIGHT = { Bronze: 1, Silver: 2, Gold: 3, Legend: 4, Rafters: 5 };
  const LADDER_SIZE = 184;
  const TOP_STREAK_CUTOFF = 25;
  const BRIDGES = [['PG', 'SG'], ['SG', 'SF'], ['SF', 'PF'], ['PF', 'C']];

  const GAMES = [
    {
      id: 'draft-dawg',
      name: "Draft Dawg's Rafters (Rafters NBA)",
      ladder: '184 historic NBA teams',
      summary: 'Five-pack card draft with instant replay (Run It Back), 1 re-roll per run, Top-25 Hot Streak, and Challenge a Friend links.',
      url: 'https://raftersnba.app/',
      sectionUrl: 'https://raftersnba.app/rafters-games#draft',
      clues: ['184', 'draft dawg', 'start a run', 'run it back', 'hot streak', 'challenge', 'rafters tier', 'top 25'],
    },
    {
      id: 'raftersnba-com',
      name: 'RaftersNBA.com (Daily & Unlimited Card Draft)',
      ladder: '150 team seasons',
      summary: 'Separate independently built card draft with a shared Daily Run countdown and an Unlimited mode on its own 150-team ladder.',
      url: 'https://raftersnba.app/rafters-games#daily',
      sectionUrl: 'https://raftersnba.app/rafters-games#daily',
      clues: ['150', 'daily', 'countdown', 'timer', 'raftersnba.com'],
    },
    {
      id: 'rafters-steam',
      name: 'Rafters on Steam (Heartvale Basketball Association)',
      ladder: '30 fictional clubs',
      summary: 'Multi-season front-office franchise management game with payrolls, owner targets, drafting, and trades.',
      url: 'https://raftersnba.app/rafters-games#steam',
      sectionUrl: 'https://raftersnba.app/rafters-games#steam',
      clues: ['30', 'steam', 'heartvale', 'payroll', 'franchise', 'owner', 'trades'],
    },
    {
      id: 'rafters-hq',
      name: 'Rafters HQ (Multi-Sport Live Scores & Stats)',
      ladder: 'Live NBA / NFL / MLB / NHL',
      summary: 'Live sports scores, standings, player stat comparisons, team news, and trivia across four major leagues.',
      url: 'https://raftersnba.app/rafters-games#stats',
      sectionUrl: 'https://raftersnba.app/rafters-games#stats',
      clues: ['live', 'scores', 'standings', 'nfl', 'mlb', 'nhl', 'trivia', 'hq'],
    },
  ];

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseTags(str) {
    const parts = String(str || '').trim().split(/[\s,/|+-]+/).filter(Boolean);
    if (!parts.length) throw new Error('Enter at least one position tag (PG, SG, SF, PF, C, or ANY).');
    if (parts.length === 1 && parts[0].toUpperCase() === 'ANY') return [...POSITIONS];
    const out = [];
    for (const p of parts) {
      const u = p.toUpperCase();
      if (!POSITIONS.includes(u)) throw new Error(`Invalid position tag "${p}". Use PG, SG, SF, PF, C, or ANY.`);
      if (!out.includes(u)) out.push(u);
    }
    return out;
  }

  function openFlexibility(openPositions) {
    const set = new Set(openPositions);
    let usable = 0;
    let dual = 0;
    const labels = [];
    for (const [a, b] of BRIDGES) {
      if (set.has(a) || set.has(b)) {
        usable += 1;
        labels.push(`${a}/${b}`);
      }
      if (set.has(a) && set.has(b)) dual += 1;
    }
    return { usable, dual, labels };
  }

  function evaluateRun(run) {
    const rank = Number(run.rank);
    if (!Number.isInteger(rank) || rank < 1 || rank > LADDER_SIZE) {
      throw new Error(`${run.label || 'Run'}: rank must be an integer between 1 and ${LADDER_SIZE}.`);
    }
    let tierSum = 0;
    const lineup = {};
    for (const pos of POSITIONS) {
      const slot = run.lineup[pos];
      const player = (slot?.player || '').trim();
      if (!player) throw new Error(`${run.label || 'Run'}: missing player name at ${pos}.`);
      if (!TIERS.includes(slot.tier)) throw new Error(`${run.label || 'Run'}: invalid tier at ${pos}.`);
      tierSum += TIER_WEIGHT[slot.tier];
      lineup[pos] = { player, tier: slot.tier, weight: TIER_WEIGHT[slot.tier] };
    }
    const pct = Number((((LADDER_SIZE - rank) / (LADDER_SIZE - 1)) * 100).toFixed(1));
    const top25 = rank <= TOP_STREAK_CUTOFF;
    const band = rank === 1 ? 'Champs (#1)' : rank <= 25 ? 'Top 25 (Hot Streak)' : rank <= 60 ? 'Contender' : rank <= 110 ? 'Playoff Field' : 'The Lottery';
    return {
      label: (run.label || 'Run').trim() || 'Untitled Run',
      rank,
      ladderSize: LADDER_SIZE,
      percentile: pct,
      top25HotStreak: top25,
      finishBand: band,
      rerollUsed: Boolean(run.rerollUsed),
      tierIndexSum: tierSum,
      lineup,
    };
  }

  function csvCell(v) {
    const s = String(v ?? '');
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function buildCsv(runs) {
    const header = ['Label', 'Rank', 'LadderSize', 'Percentile', 'Top25HotStreak', 'FinishBand', 'RerollUsed', 'TierIndexSum', 'PG', 'PG_Tier', 'SG', 'SG_Tier', 'SF', 'SF_Tier', 'PF', 'PF_Tier', 'C', 'C_Tier'];
    const rows = runs.map((r) => [
      r.label, r.rank, r.ladderSize, r.percentile, r.top25HotStreak ? 'yes' : 'no', r.finishBand, r.rerollUsed ? 'yes' : 'no', r.tierIndexSum,
      r.lineup.PG.player, r.lineup.PG.tier,
      r.lineup.SG.player, r.lineup.SG.tier,
      r.lineup.SF.player, r.lineup.SF.tier,
      r.lineup.PF.player, r.lineup.PF.tier,
      r.lineup.C.player, r.lineup.C.tier,
    ]);
    return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n') + '\n';
  }

  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        document.getElementById(t.getAttribute('aria-controls')).hidden = !active;
      });
    });
  });

  // Pack rows builder
  const packTbody = document.getElementById('pack-rows');
  function renderPackInputs(cards) {
    packTbody.innerHTML = cards.map((c, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><input type="text" class="p-name" value="${esc(c.name)}" aria-label="Card ${idx + 1} name"></td>
        <td><input type="text" class="p-pos" value="${esc(c.positions)}" aria-label="Card ${idx + 1} positions"></td>
        <td>
          <select class="p-tier" aria-label="Card ${idx + 1} tier">
            ${TIERS.map((t) => `<option value="${t}" ${c.tier === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </td>
        <td><input type="checkbox" class="p-mystery" ${c.mystery ? 'checked' : ''} aria-label="Card ${idx + 1} is mystery"></td>
      </tr>
    `).join('');
  }

  function loadPack1() {
    document.getElementById('pack-number').value = '1';
    document.querySelectorAll('input[name="filled"]').forEach((el) => { el.checked = false; });
    document.getElementById('reroll-available').checked = true;
    renderPackInputs([
      { name: 'Joe Johnson', positions: 'SG/SF', tier: 'Silver', mystery: false },
      { name: 'Buck Williams', positions: 'SF/PF', tier: 'Silver', mystery: false },
      { name: 'Lamar Odom', positions: 'SF/PF', tier: 'Silver', mystery: false },
      { name: 'DeAndre Jordan', positions: 'C', tier: 'Silver', mystery: false },
      { name: 'Grayson Allen', positions: 'PG', tier: 'Bronze', mystery: false },
    ]);
    runPackAnalysis();
  }

  function loadPack5() {
    document.getElementById('pack-number').value = '5';
    document.querySelectorAll('input[name="filled"]').forEach((el) => {
      el.checked = ['PG', 'SG', 'PF', 'C'].includes(el.value);
    });
    document.getElementById('reroll-available').checked = true;
    renderPackInputs([
      { name: 'Lenny Wilkens', positions: 'PG', tier: 'Legend', mystery: false },
      { name: 'Evan Mobley', positions: 'PF/C', tier: 'Silver', mystery: false },
      { name: 'Draymond Green', positions: 'PF/C', tier: 'Gold', mystery: false },
      { name: 'Vince Carter', positions: 'SF', tier: 'Gold', mystery: false },
      { name: 'Mystery Player', positions: 'ANY', tier: 'Silver', mystery: true },
    ]);
    runPackAnalysis();
  }

  function runPackAnalysis() {
    const errEl = document.getElementById('pack-error');
    const outEl = document.getElementById('pack-output');
    errEl.hidden = true;
    try {
      const packNumber = Number(document.getElementById('pack-number').value);
      const filled = Array.from(document.querySelectorAll('input[name="filled"]:checked')).map((el) => el.value);
      const filledSet = new Set(filled);
      const open = POSITIONS.filter((p) => !filledSet.has(p));
      const rerollAvail = document.getElementById('reroll-available').checked;

      const rows = Array.from(packTbody.querySelectorAll('tr')).map((tr) => {
        const mystery = tr.querySelector('.p-mystery').checked;
        const name = tr.querySelector('.p-name').value.trim() || (mystery ? 'Mystery Card' : '');
        if (!name) throw new Error('Every non-mystery card needs a player name.');
        const eligible = parseTags(tr.querySelector('.p-pos').value);
        const tier = mystery ? null : tr.querySelector('.p-tier').value;
        const openEligible = eligible.filter((p) => !filledSet.has(p));
        const options = openEligible.map((slot) => {
          const flex = openFlexibility(open.filter((p) => p !== slot));
          return { slot, usable: flex.usable, dual: flex.dual, labels: flex.labels };
        }).sort((a, b) => b.usable - a.usable || b.dual - a.dual || POSITIONS.indexOf(a.slot) - POSITIONS.indexOf(b.slot));
        return { name, mystery, tier, weight: tier ? TIER_WEIGHT[tier] : 0, eligible, openEligible, locked: openEligible.length === 0, options };
      });

      const playable = rows.filter((r) => !r.locked);
      const knownPlayable = playable.filter((r) => !r.mystery);
      const bestWeight = knownPlayable.reduce((m, r) => Math.max(m, r.weight), 0);
      const bestTier = bestWeight ? TIERS[bestWeight - 1] : null;

      let advice = 'Save re-roll for a tighter late pack.';
      let cls = 'ok';
      if (!rerollAvail) {
        advice = 'Re-roll already spent for this run. Take the highest-value eligible pick.';
        cls = '';
      } else if (playable.length === 0) {
        advice = 'All 5 cards are locked out — use your re-roll immediately.';
        cls = 'warn';
      } else if (knownPlayable.length === 0) {
        advice = packNumber >= 4
          ? 'Only a mystery card fits. Late-pack mystery odds improve, or spend your re-roll for 5 fresh cards.'
          : 'Only a mystery card fits. Consider re-rolling to avoid an early blind pick.';
        cls = 'warn';
      } else if (bestWeight <= 1 && packNumber >= 4) {
        advice = 'Best eligible known card is Bronze in a late pack — spending your re-roll maximizes upside.';
        cls = 'warn';
      } else if (bestWeight <= 2 && packNumber === 5) {
        advice = 'Pack 5 is your last chance to use the re-roll if you want higher upside than Silver.';
        cls = '';
      } else {
        advice = `Playable ${bestTier} option available (${knownPlayable.length} known playable). Save your single re-roll.`;
      }

      outEl.innerHTML = `
        <div class="summary-card ${cls}">
          <strong>Pack ${packNumber} Verdict: ${esc(advice)}</strong>
          <div class="metric-strip">
            <div><strong>${playable.length} / 5</strong><span>Playable cards</span></div>
            <div><strong>${5 - playable.length}</strong><span>Locked out</span></div>
            <div><strong>${open.length ? open.join(', ') : 'None'}</strong><span>Open slots</span></div>
            <div><strong>${bestTier || 'Mystery only'}</strong><span>Best known tier</span></div>
          </div>
        </div>
        <div class="result-grid">
          ${rows.map((r) => `
            <div class="mini-card ${r.locked ? 'locked' : ''}">
              <div>
                <span class="tag-pill ${r.locked ? 'bad' : 'good'}">${r.locked ? 'LOCKED' : 'ELIGIBLE'}</span>
                <span class="tag-pill">${esc(r.mystery ? 'Mystery' : r.tier)}</span>
              </div>
              <p style="color:#fff;font-weight:700;margin:6px 0 4px;">${esc(r.name)}</p>
              <p style="font-size:13px;margin:0;">Tags: <code>${esc(r.eligible.join('/'))}</code></p>
              ${r.locked ? '<p style="font-size:12px;margin:4px 0 0;">No open slot matches this card.</p>' : r.options.map((o, i) => `
                <p style="font-size:12px;margin:4px 0 0;">
                  ${i === 0 ? '★ ' : ''}Place at <strong>${o.slot}</strong> → ${o.usable}/4 bridges open (${o.dual} dual-slot)
                </p>
              `).join('')}
            </div>
          `).join('')}
        </div>
      `;
    } catch (e) {
      errEl.textContent = e.message;
      errEl.hidden = false;
      outEl.innerHTML = '';
    }
  }

  // Run Comparator builder
  function renderSlotInputs(prefix, defaults) {
    const container = document.getElementById(`${prefix}-slots`);
    container.innerHTML = POSITIONS.map((pos) => `
      <div class="slot-row">
        <span class="slot-tag">${pos}</span>
        <input type="text" id="${prefix}-${pos}-player" value="${esc(defaults[pos].player)}" aria-label="Run ${prefix.toUpperCase()} ${pos} player">
        <select id="${prefix}-${pos}-tier" aria-label="Run ${prefix.toUpperCase()} ${pos} tier">
          ${TIERS.map((t) => `<option value="${t}" ${defaults[pos].tier === t ? 'selected' : ''}>${t}</option>`).join('')}
        </select>
      </div>
    `).join('');
  }

  function loadDefaultCompare() {
    document.getElementById('a-label').value = 'Top-25 Hot Streak';
    document.getElementById('a-rank').value = '19';
    document.getElementById('a-reroll').checked = true;
    renderSlotInputs('a', {
      PG: { player: 'Chris Paul', tier: 'Legend' },
      SG: { player: 'Klay Thompson', tier: 'Gold' },
      SF: { player: 'Scottie Pippen', tier: 'Legend' },
      PF: { player: 'Tim Duncan', tier: 'Rafters' },
      C: { player: 'Alonzo Mourning', tier: 'Gold' },
    });

    document.getElementById('b-label').value = 'Guide Walkthrough';
    document.getElementById('b-rank').value = '128';
    document.getElementById('b-reroll').checked = false;
    renderSlotInputs('b', {
      PG: { player: 'Doug Collins', tier: 'Silver' },
      SG: { player: 'Joe Johnson', tier: 'Silver' },
      SF: { player: 'Vince Carter', tier: 'Gold' },
      PF: { player: 'Anthony Davis', tier: 'Legend' },
      C: { player: 'Andre Drummond', tier: 'Silver' },
    });
    runCompare();
  }

  function loadTieCompare() {
    loadDefaultCompare();
    document.getElementById('a-label').value = 'Run A (#25 Tie)';
    document.getElementById('a-rank').value = '25';
    document.getElementById('b-label').value = 'Run B (#25 Tie)';
    document.getElementById('b-rank').value = '25';
    runCompare();
  }

  function readRun(prefix) {
    const lineup = {};
    for (const pos of POSITIONS) {
      lineup[pos] = {
        player: document.getElementById(`${prefix}-${pos}-player`).value,
        tier: document.getElementById(`${prefix}-${pos}-tier`).value,
      };
    }
    return {
      label: document.getElementById(`${prefix}-label`).value,
      rank: Number(document.getElementById(`${prefix}-rank`).value),
      rerollUsed: document.getElementById(`${prefix}-reroll`).checked,
      lineup,
    };
  }

  let lastCompared = null;

  function runCompare() {
    const errEl = document.getElementById('compare-error');
    const outEl = document.getElementById('compare-output');
    errEl.hidden = true;
    try {
      const a = evaluateRun(readRun('a'));
      const b = evaluateRun(readRun('b'));
      const rankDelta = a.rank - b.rank;
      const pctDelta = Number((a.percentile - b.percentile).toFixed(1));
      const tierDelta = a.tierIndexSum - b.tierIndexSum;
      const signedRank = rankDelta > 0 ? `+${rankDelta}` : `${rankDelta}`;
      const signedTier = tierDelta > 0 ? `+${tierDelta}` : `${tierDelta}`;

      let verdict;
      if (rankDelta < 0) verdict = `${a.label} (#${a.rank}) finished ${Math.abs(rankDelta)} spots ahead of ${b.label} (#${b.rank}).`;
      else if (rankDelta > 0) verdict = `${b.label} (#${b.rank}) finished ${rankDelta} spots ahead of ${a.label} (#${a.rank}).`;
      else verdict = `Tie on the 184-team ladder at #${a.rank} / 184 (different lineups; observational tier-index diff A − B = ${signedTier}).`;

      lastCompared = { comparisonOrder: 'A - B', rankDelta, percentileDelta: pctDelta, tierIndexDelta: tierDelta, runA: a, runB: b };

      outEl.innerHTML = `
        <div class="summary-card ok">
          <strong>${esc(verdict)}</strong>
          <div class="metric-strip">
            <div><strong>${esc(signedRank)}</strong><span>Rank Delta (A − B)</span></div>
            <div><strong>${a.percentile}% vs ${b.percentile}%</strong><span>184-Team Percentile</span></div>
            <div><strong>${a.top25HotStreak ? 'YES' : 'NO'} / ${b.top25HotStreak ? 'YES' : 'NO'}</strong><span>Top-25 Hot Streak (A / B)</span></div>
            <div><strong>${esc(signedTier)}</strong><span>Tier-Index Diff (A − B)</span></div>
          </div>
        </div>
        <div class="result-grid">
          ${POSITIONS.map((pos) => {
            const pa = a.lineup[pos];
            const pb = b.lineup[pos];
            const d = pa.weight - pb.weight;
            return `
              <div class="mini-card">
                <span class="tag-pill">${pos}</span>
                <span class="tag-pill ${d > 0 ? 'good' : d < 0 ? 'bad' : ''}">Tier Δ ${d > 0 ? `+${d}` : d}</span>
                <p style="font-size:13px;color:#fff;margin:6px 0 2px;">A: ${esc(pa.player)} (${esc(pa.tier)})</p>
                <p style="font-size:13px;margin:0;">B: ${esc(pb.player)} (${esc(pb.tier)})</p>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } catch (e) {
      lastCompared = null;
      errEl.textContent = e.message;
      errEl.hidden = false;
      outEl.innerHTML = '';
    }
  }

  // Game Finder
  function runFinder(clueOverride) {
    const input = document.getElementById('finder-input');
    if (typeof clueOverride === 'string') input.value = clueOverride;
    const raw = input.value.trim().toLowerCase();
    const out = document.getElementById('finder-output');
    if (!raw) {
      out.innerHTML = '<div class="summary-card warn"><strong>Enter a clue</strong><p>Try 184, 150, 30, daily, steam, challenge, or live.</p></div>';
      return;
    }
    const matches = GAMES.filter((g) => g.id === raw || g.clues.some((c) => raw.includes(c) || c.includes(raw)));
    if (!matches.length) {
      out.innerHTML = `<div class="summary-card warn"><strong>No direct match for "${esc(input.value)}"</strong><p>Check the full comparison table at <a href="https://raftersnba.app/rafters-games" target="_blank" rel="noopener">raftersnba.app/rafters-games</a>.</p></div>`;
      return;
    }
    out.innerHTML = matches.map((g) => `
      <div class="summary-card ok">
        <strong>${esc(g.name)}</strong>
        <p style="margin:6px 0;"><strong>Key Indicator:</strong> ${esc(g.ladder)}</p>
        <p>${esc(g.summary)}</p>
        <p style="margin:0;"><a href="${esc(g.sectionUrl)}" target="_blank" rel="noopener">Read full guide section on raftersnba.app ↗</a></p>
      </div>
    `).join('');
  }

  // Wire buttons
  document.getElementById('preset-pack1').addEventListener('click', loadPack1);
  document.getElementById('preset-pack5').addEventListener('click', loadPack5);
  document.getElementById('btn-analyze-pack').addEventListener('click', runPackAnalysis);

  document.getElementById('preset-compare-default').addEventListener('click', loadDefaultCompare);
  document.getElementById('preset-compare-tie').addEventListener('click', loadTieCompare);
  document.getElementById('btn-compare').addEventListener('click', runCompare);

  document.getElementById('btn-export-csv').addEventListener('click', () => {
    runCompare();
    if (!lastCompared) return;
    const csv = buildCsv([lastCompared.runA, lastCompared.runB]);
    triggerDownload('raftersnba-runs.csv', csv, 'text/csv;charset=utf-8');
  });

  document.getElementById('btn-export-json').addEventListener('click', () => {
    runCompare();
    if (!lastCompared) return;
    triggerDownload('raftersnba-comparison.json', JSON.stringify(lastCompared, null, 2) + '\n', 'application/json;charset=utf-8');
  });

  document.getElementById('btn-find-game').addEventListener('click', () => runFinder());
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => runFinder(chip.dataset.clue));
  });

  // Initial render
  loadPack1();
  loadDefaultCompare();
  runFinder('184');

  // Offline PWA registration on HTTPS
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
})();
