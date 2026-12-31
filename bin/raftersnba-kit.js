#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import {
  analyzePack,
  compareRuns,
  evaluateRun,
  exportRunsCsv,
  identifyRaftersGame,
  LADDER_SIZE,
  TOP_STREAK_CUTOFF,
} from '../src/index.js';

function printHelp() {
  console.log(`raftersnba-kit — Offline companion CLI for Rafters NBA (https://raftersnba.app/)

Usage:
  raftersnba-kit pack <file.json | ->        Analyze a pack for lockouts, slot flexibility & re-roll advice
  raftersnba-kit eval <file.json | ->        Validate & summarize a completed 1-184 ladder run
  raftersnba-kit compare <a.json> <b.json>   Compare Run A vs Run B (signed rankDelta = A - B)
  raftersnba-kit csv <a.json> [b.json ...]   Export one or more validated runs as RFC-4180 CSV
  raftersnba-kit identify <clue>             Identify which Rafters basketball site matches a clue (184, 150, 30, live)
  raftersnba-kit --help                      Show this help message

Notes:
  - Offline utility only (no network requests, no Draft Dawg account access, no hidden rating formula).
  - Ladder range: 1..${LADDER_SIZE} (smaller is better; Top ${TOP_STREAK_CUTOFF} builds a Hot Streak).
  - Full browser guide & game player: https://raftersnba.app/
`);
}

function readJsonInput(source) {
  const text = source === '-' ? readFileSync(0, 'utf8') : readFileSync(source, 'utf8');
  return JSON.parse(text);
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  const [cmd, ...rest] = args;

  try {
    if (cmd === 'pack') {
      if (rest.length !== 1) {
        console.error('Usage: raftersnba-kit pack <file.json | ->');
        process.exit(2);
      }
      const data = readJsonInput(rest[0]);
      const result = analyzePack(data);
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    }

    if (cmd === 'eval') {
      if (rest.length !== 1) {
        console.error('Usage: raftersnba-kit eval <file.json | ->');
        process.exit(2);
      }
      const data = readJsonInput(rest[0]);
      const result = evaluateRun(data);
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    }

    if (cmd === 'compare') {
      if (rest.length !== 2) {
        console.error('Usage: raftersnba-kit compare <runA.json> <runB.json>');
        process.exit(2);
      }
      const runA = readJsonInput(rest[0]);
      const runB = readJsonInput(rest[1]);
      const result = compareRuns(runA, runB);
      console.log(JSON.stringify(result, null, 2));
      process.exit(0);
    }

    if (cmd === 'csv') {
      if (rest.length < 1) {
        console.error('Usage: raftersnba-kit csv <run1.json> [run2.json ...]');
        process.exit(2);
      }
      const runs = rest.map((file) => readJsonInput(file));
      process.stdout.write(exportRunsCsv(runs));
      process.exit(0);
    }

    if (cmd === 'identify') {
      if (rest.length < 1) {
        console.error('Usage: raftersnba-kit identify <clue>');
        process.exit(2);
      }
      const result = identifyRaftersGame(rest.join(' '));
      console.log(JSON.stringify(result, null, 2));
      process.exit(result.matchedCount > 0 ? 0 : 1);
    }

    console.error(`Unknown command: ${cmd}. Run "raftersnba-kit --help" for usage.`);
    process.exit(2);
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

main();
