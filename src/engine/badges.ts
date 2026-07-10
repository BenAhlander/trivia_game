import type { CategoryId } from './types';
import type { RankResult } from './ranks';

export interface BadgeDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

const CATEGORY_NAMES: Record<CategoryId, string> = {
  'pop-culture': 'Pop Culture',
  science: 'Science',
  geography: 'Geography',
  sports: 'Sports',
  'art-literature': 'Art & Literature',
  history: 'History',
};

export const CATEGORY_IDS = Object.keys(CATEGORY_NAMES) as CategoryId[];

/** §3.10 — the MVP badge set, all localStorage. */
export const BADGES: BadgeDef[] = [
  { id: 'first-run', name: 'First Run', emoji: '🎮', description: 'Finish your first run' },
  { id: 'streak-10', name: 'On Fire', emoji: '🔥', description: 'Hit a 10-answer streak' },
  { id: 'streak-20', name: 'Unstoppable', emoji: '⚡', description: 'Hit a 20-answer streak' },
  {
    id: 'speed-demon',
    name: 'Speed Demon',
    emoji: '💨',
    description: '10 answers under 2s in one run',
  },
  {
    id: 'perfect-10',
    name: 'Perfect 10',
    emoji: '💯',
    description: 'Start a run with 10 straight correct answers',
  },
  ...CATEGORY_IDS.map((id) => ({
    id: `category-lv5-${id}`,
    name: `${CATEGORY_NAMES[id]} Master`,
    emoji: '🏅',
    description: `Reach Level 5 in ${CATEGORY_NAMES[id]}`,
  })),
  { id: 'daily-7', name: 'Week Streak', emoji: '📅', description: 'Play 7 days in a row' },
  { id: 'legend', name: 'LEGEND', emoji: '👑', description: 'Earn the LEGEND rank' },
];

export const BADGE_MAP: Record<string, BadgeDef> = Object.fromEntries(
  BADGES.map((b) => [b.id, b])
);

export interface RunBadgeFacts {
  bestStreak: number;
  /** Correct answers under 2s this run. */
  fastCorrect: number;
  /** First 10 answers of the run were all correct. */
  perfectTen: boolean;
}

/** Badges earnable mid-run (shown as a toast the moment they unlock). */
export function runBadges(facts: RunBadgeFacts): string[] {
  const earned: string[] = [];
  if (facts.bestStreak >= 10) earned.push('streak-10');
  if (facts.bestStreak >= 20) earned.push('streak-20');
  if (facts.fastCorrect >= 10) earned.push('speed-demon');
  if (facts.perfectTen) earned.push('perfect-10');
  return earned;
}

export interface ProfileBadgeFacts {
  totalRuns: number;
  rank: RankResult;
  dailyStreak: number;
  masteryLevels: Partial<Record<CategoryId, number>>;
}

/** Badges evaluated when a run is recorded into the profile. */
export function profileBadges(facts: ProfileBadgeFacts): string[] {
  const earned: string[] = [];
  if (facts.totalRuns >= 1) earned.push('first-run');
  if (facts.rank === 'legend') earned.push('legend');
  if (facts.dailyStreak >= 7) earned.push('daily-7');
  for (const id of CATEGORY_IDS) {
    if ((facts.masteryLevels[id] ?? 1) >= 5) earned.push(`category-lv5-${id}`);
  }
  return earned;
}
