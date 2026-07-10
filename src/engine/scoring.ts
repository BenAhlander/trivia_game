import type { Difficulty } from './types';

/** §3.6 — base points per difficulty. */
export const BASE_POINTS: Record<Difficulty, number> = { 1: 100, 2: 150, 3: 200 };

export type Multiplier = 1 | 2 | 3 | 5;

/** §3.6 — speed bonus: +50 under 3s, +25 under 5s. */
export function speedBonus(answerMs: number): number {
  if (answerMs < 3000) return 50;
  if (answerMs < 5000) return 25;
  return 0;
}

/** §3.6 — combo multiplier from the current streak (after this answer). */
export function multiplierForStreak(streak: number): Multiplier {
  if (streak >= 10) return 5;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export interface ScoreInput {
  difficulty: Difficulty;
  answerMs: number;
  /** Streak count including this correct answer. */
  streak: number;
  golden?: boolean;
  frenzy?: boolean;
}

/**
 * question score = (base + speed bonus) × multiplier,
 * ×3 on a Golden Question, ×2 during Frenzy (both stack — the jackpot).
 */
export function questionScore(input: ScoreInput): number {
  let score =
    (BASE_POINTS[input.difficulty] + speedBonus(input.answerMs)) *
    multiplierForStreak(input.streak);
  if (input.golden) score *= 3;
  if (input.frenzy) score *= 2;
  return score;
}
