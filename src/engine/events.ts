import type { RNG } from './rng';

/** §3.7 — variable reward events, rolled per question with the run's seeded RNG. */
export const GOLDEN_CHANCE = 0.08;
export const TIME_BONUS_CHANCE = 0.1;
export const TIME_BONUS_SECONDS = 3;

/** §3.7 — every correct answer at streak ≥ 3 grants a flat +1s. */
export const STREAK_TIME_REWARD_SECONDS = 1;
export const STREAK_TIME_REWARD_MIN_STREAK = 3;

export const FRENZY_TRIGGER_STREAK = 8;
export const FRENZY_DURATION_MS = 10_000;

export interface QuestionEvents {
  golden: boolean;
  timeBonus: boolean;
}

/**
 * Rolls both events independently. A question can be golden AND carry a
 * time bonus — rare, and exactly the kind of jackpot P1 wants.
 * Always consumes exactly 2 RNG draws so Daily Mix sequences stay aligned.
 */
export function rollEvents(rng: RNG): QuestionEvents {
  const golden = rng() < GOLDEN_CHANCE;
  const timeBonus = rng() < TIME_BONUS_CHANCE;
  return { golden, timeBonus };
}

/** Frenzy fires once per run, at streak 8. */
export function shouldTriggerFrenzy(streak: number, frenzyUsed: boolean): boolean {
  return !frenzyUsed && streak >= FRENZY_TRIGGER_STREAK;
}

/** Seconds of clock added by a correct answer (streak = value after the answer). */
export function timeReward(streak: number, timeBonus: boolean): number {
  let seconds = 0;
  if (timeBonus) seconds += TIME_BONUS_SECONDS;
  if (streak >= STREAK_TIME_REWARD_MIN_STREAK) seconds += STREAK_TIME_REWARD_SECONDS;
  return seconds;
}
