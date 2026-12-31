export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C';
export type Tier = 'Bronze' | 'Silver' | 'Gold' | 'Legend' | 'Rafters';

export const POSITIONS: readonly Position[];
export const TIERS: readonly Tier[];
export const TIER_WEIGHT: Readonly<Record<Tier, number>>;
export const LADDER_SIZE: 184;
export const TOP_STREAK_CUTOFF: 25;
export const PACK_COUNT: 5;
export const CARDS_PER_PACK: 5;
export const RAFTERS_TIER_POOL_SIZE: 15;
export const DUAL_POSITION_BRIDGES: readonly (readonly [Position, Position])[];

export interface PackCardInput {
  name?: string;
  positions: string | string[];
  tier?: Tier | string;
  mystery?: boolean;
}

export interface AnalyzePackInput {
  filledPositions?: (Position | string)[];
  cards: PackCardInput[];
  packNumber?: number;
  rerollAvailable?: boolean;
}

export interface LineupSlotInput {
  player: string;
  tier: Tier | string;
  mysteryPick?: boolean;
}

export interface RunInput {
  label?: string;
  rank: number;
  rerollUsed?: boolean;
  lineup: Record<Position, LineupSlotInput>;
}

export function normalizePosition(pos: string): Position | null;
export function normalizeTier(tier: string): Tier | null;
export function parsePositionTags(tags: string | string[]): Position[];
export function measureOpenFlexibility(openPositions: Position[]): {
  openSlots: Position[];
  usableBridges: number;
  dualOptionBridges: number;
  openBridgeLabels: string[];
};
export function analyzePack(input: AnalyzePackInput): Record<string, unknown>;
export function evaluateRun(run: RunInput): Record<string, unknown>;
export function compareRuns(runA: RunInput, runB: RunInput): Record<string, unknown>;
export function identifyRaftersGame(clue: string): Record<string, unknown>;
export function exportRunsCsv(runs: RunInput[]): string;
