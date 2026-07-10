export interface MasteryState {
  level: number;
  /** XP accumulated toward the next level. */
  xp: number;
}

export const INITIAL_MASTERY: MasteryState = { level: 1, xp: 0 };
export const MAX_LEVEL = 10;

/** §3.11 — each level needs 500 × level XP to advance. */
export function xpToNextLevel(level: number): number {
  return 500 * level;
}

/** §3.11 — XP per run = score ÷ 10. */
export function xpFromScore(score: number): number {
  return Math.floor(score / 10);
}

export interface MasteryGain {
  state: MasteryState;
  levelsGained: number;
}

export function addXp(state: MasteryState, gained: number): MasteryGain {
  let { level, xp } = state;
  xp += Math.max(0, gained);
  let levelsGained = 0;
  while (level < MAX_LEVEL && xp >= xpToNextLevel(level)) {
    xp -= xpToNextLevel(level);
    level += 1;
    levelsGained += 1;
  }
  if (level >= MAX_LEVEL) {
    level = MAX_LEVEL;
    xp = Math.min(xp, xpToNextLevel(MAX_LEVEL));
  }
  return { state: { level, xp }, levelsGained };
}

/** Progress toward the next level, 0..1 (full at max level). */
export function masteryProgress(state: MasteryState): number {
  if (state.level >= MAX_LEVEL) return 1;
  return Math.min(1, state.xp / xpToNextLevel(state.level));
}
