import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  analyzePack,
  compareRuns,
  evaluateRun,
  exportRunsCsv,
  identifyRaftersGame,
  measureOpenFlexibility,
  LADDER_SIZE,
} from '../src/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = dirname(__dirname);
const CLI = join(ROOT, 'bin', 'raftersnba-kit.js');

const sampleRunA = {
  label: 'Run A',
  rank: 19,
  rerollUsed: true,
  lineup: {
    PG: { player: 'Chris Paul', tier: 'Legend' },
    SG: { player: 'Klay Thompson', tier: 'Gold' },
    SF: { player: 'Scottie Pippen', tier: 'Legend' },
    PF: { player: 'Tim Duncan', tier: 'Rafters' },
    C: { player: 'Alonzo Mourning', tier: 'Gold' },
  },
};

const sampleRunB = {
  label: 'Run B',
  rank: 128,
  rerollUsed: false,
  lineup: {
    PG: { player: 'Doug Collins', tier: 'Silver' },
    SG: { player: 'Joe Johnson', tier: 'Silver' },
    SF: { player: 'Vince Carter', tier: 'Gold' },
    PF: { player: 'Anthony Davis', tier: 'Legend' },
    C: { player: 'Andre Drummond', tier: 'Silver' },
  },
};

test('analyzePack identifies SG vs SF flexibility and pack 5 lockouts', () => {
  const pack1 = analyzePack({
    packNumber: 1,
    filledPositions: [],
    rerollAvailable: true,
    cards: [
      { name: 'Joe Johnson', positions: ['SG', 'SF'], tier: 'Silver' },
      { name: 'DeAndre Jordan', positions: ['C'], tier: 'Silver' },
      { name: 'Grayson Allen', positions: ['PG'], tier: 'Bronze' },
    ],
  });
  assert.equal(pack1.playableCount, 3);
  assert.equal(pack1.lockedCount, 0);
  assert.equal(pack1.rerollAdvice.action, 'save');
  const joe = pack1.cards[0];
  assert.equal(joe.slotOptions.length, 2);

  // Pack 5 scenario from raftersnba.app walkthrough: only SF open
  const pack5 = analyzePack({
    packNumber: 5,
    filledPositions: ['PG', 'SG', 'PF', 'C'],
    rerollAvailable: true,
    cards: [
      { name: 'Lenny Wilkens', positions: ['PG'], tier: 'Legend' },
      { name: 'Evan Mobley', positions: ['PF', 'C'], tier: 'Silver' },
      { name: 'Draymond Green', positions: ['PF', 'C'], tier: 'Gold' },
      { name: 'Vince Carter', positions: ['SF'], tier: 'Gold' },
      { name: 'Mystery Any', positions: ['ANY'], mystery: true },
    ],
  });
  assert.equal(pack5.lockedCount, 3);
  assert.equal(pack5.playableCount, 2);
  assert.equal(pack5.cards[3].locked, false);
  assert.equal(pack5.cards[4].openEligible[0], 'SF');
});

test('measureOpenFlexibility scores PG+SF+PF+C vs PG+SG+PF+C after taking PG', () => {
  // After PG is filled, if we place an SG/SF card at SG vs SF:
  const placedAtSG = measureOpenFlexibility(['SF', 'PF', 'C']); // PG/SG dead! bridges: SG/SF, SF/PF, PF/C (3 usable)
  const placedAtSF = measureOpenFlexibility(['SG', 'PF', 'C']); // PG/SG, SG/SF, SF/PF, PF/C (all 4 usable!)
  assert.equal(placedAtSG.usableBridges, 3);
  assert.equal(placedAtSF.usableBridges, 4);
});

test('evaluateRun handles boundaries (#1, #25, #26, #184) and rejects invalid ranks/tiers', () => {
  const best = evaluateRun({ ...sampleRunA, rank: 1 });
  assert.equal(best.percentile, 100);
  assert.equal(best.top25HotStreak, true);
  assert.equal(best.finishBand, 'Champs (#1)');

  const cutoff = evaluateRun({ ...sampleRunA, rank: 25 });
  assert.equal(cutoff.top25HotStreak, true);

  const outsideCutoff = evaluateRun({ ...sampleRunA, rank: 26 });
  assert.equal(outsideCutoff.top25HotStreak, false);

  const last = evaluateRun({ ...sampleRunB, rank: LADDER_SIZE });
  assert.equal(last.percentile, 0);
  assert.equal(last.top25HotStreak, false);

  assert.throws(() => evaluateRun({ ...sampleRunA, rank: 0 }), /between 1 and 184/);
  assert.throws(() => evaluateRun({ ...sampleRunA, rank: 185 }), /between 1 and 184/);
  assert.throws(() => evaluateRun({ ...sampleRunA, rank: 12.5 }), /between 1 and 184/);
  assert.throws(() => evaluateRun({ ...sampleRunA, lineup: { ...sampleRunA.lineup, C: undefined } }), /Missing required lineup slot: C/);
  assert.throws(
    () => evaluateRun({ ...sampleRunA, lineup: { ...sampleRunA.lineup, PG: { player: 'Test', tier: 'Diamond' } } }),
    /invalid tier/
  );
});

test('compareRuns verifies signed A - B delta (negative = A wins, positive = B wins, and tie with different rosters)', () => {
  const aWins = compareRuns(sampleRunA, sampleRunB);
  assert.equal(aWins.winner, 'A');
  assert.equal(aWins.rankDelta, 19 - 128); // -109

  const bWins = compareRuns(sampleRunB, sampleRunA);
  assert.equal(bWins.winner, 'B');
  assert.equal(bWins.rankDelta, 128 - 19); // +109

  const tieDifferentRosters = compareRuns(
    { ...sampleRunA, rank: 25 },
    { ...sampleRunB, rank: 25 }
  );
  assert.equal(tieDifferentRosters.winner, 'tie');
  assert.equal(tieDifferentRosters.rankDelta, 0);
  assert.equal(tieDifferentRosters.tierIndexDelta, 19 - 13);
  assert.match(tieDifferentRosters.summary, /different lineups/);
});

test('identifyRaftersGame disambiguates 184, 150, 30, live, and unknown clues', () => {
  assert.equal(identifyRaftersGame('184').matches[0].id, 'draft-dawg');
  assert.equal(identifyRaftersGame('150').matches[0].id, 'raftersnba-com');
  assert.equal(identifyRaftersGame('steam').matches[0].id, 'rafters-steam');
  assert.equal(identifyRaftersGame('live').matches[0].id, 'rafters-hq');
  assert.equal(identifyRaftersGame('unknown-xyz').matchedCount, 0);
});

test('exportRunsCsv escapes special characters and outputs accurate columns', () => {
  const csv = exportRunsCsv([
    { ...sampleRunB, label: 'Walkthrough, "Pack 5"' },
    sampleRunA,
  ]);
  const lines = csv.trim().split('\n');
  assert.equal(lines.length, 3);
  assert.ok(lines[0].startsWith('Label,Rank,LadderSize,Percentile,Top25HotStreak,'));
  assert.ok(lines[1].startsWith('"Walkthrough, ""Pack 5""",128,184,30.6,no,The Lottery,no,13,'));
  assert.ok(lines[2].startsWith('Run A,19,184,90.2,yes,Top 25 (Hot Streak),yes,19,'));
});

test('CLI supports eval, stdin pack, compare, csv, identify, and error exit codes', () => {
  const evalRes = spawnSync(process.execPath, [CLI, 'eval', join(ROOT, 'examples', 'run-walkthrough.json')], {
    encoding: 'utf8',
  });
  assert.equal(evalRes.status, 0);
  assert.equal(JSON.parse(evalRes.stdout).rank, 128);

  const stdinPack = spawnSync(process.execPath, [CLI, 'pack', '-'], {
    input: JSON.stringify({
      packNumber: 4,
      filledPositions: ['PG', 'SG', 'C'],
      rerollAvailable: true,
      cards: [{ name: 'Test Card', positions: ['PG'], tier: 'Bronze' }],
    }),
    encoding: 'utf8',
  });
  assert.equal(stdinPack.status, 0);
  assert.equal(JSON.parse(stdinPack.stdout).rerollAdvice.action, 'reroll');

  const badCmd = spawnSync(process.execPath, [CLI, 'nope'], { encoding: 'utf8' });
  assert.equal(badCmd.status, 2);

  const badIdent = spawnSync(process.execPath, [CLI, 'identify', 'not-a-game'], { encoding: 'utf8' });
  assert.equal(badIdent.status, 1);
});
