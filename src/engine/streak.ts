export interface StreakState {
  current: number;
  best: number;
}

export const INITIAL_STREAK: StreakState = { current: 0, best: 0 };

export const STREAK_MILESTONES = [3, 6, 10] as const;
export type StreakMilestone = (typeof STREAK_MILESTONES)[number];

/** Visual stage: 0 none · 1 🔥 · 2 🔥🔥 + edge glow · 3 INFERNO. */
export type StreakStage = 0 | 1 | 2 | 3;

export interface StreakResult {
  state: StreakState;
  /** Milestone hit by this exact answer (3 / 6 / 10), else null. */
  milestone: StreakMilestone | null;
  /** True when a non-zero streak was just broken. */
  broke: boolean;
  /** The streak value that was lost (0 when nothing broke). */
  lostStreak: number;
}

export function advanceStreak(state: StreakState, correct: boolean): StreakResult {
  if (correct) {
    const current = state.current + 1;
    const milestone = (STREAK_MILESTONES as readonly number[]).includes(current)
      ? (current as StreakMilestone)
      : null;
    return {
      state: { current, best: Math.max(state.best, current) },
      milestone,
      broke: false,
      lostStreak: 0,
    };
  }
  return {
    state: { current: 0, best: state.best },
    milestone: null,
    broke: state.current > 0,
    lostStreak: state.current,
  };
}

export function streakStage(current: number): StreakStage {
  if (current >= 10) return 3;
  if (current >= 6) return 2;
  if (current >= 3) return 1;
  return 0;
}
