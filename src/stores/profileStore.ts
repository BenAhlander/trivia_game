import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CategoryId, PoolId } from '../engine/types';
import { todayKey } from '../engine/rng';
import { addXp, INITIAL_MASTERY, xpFromScore, type MasteryState } from '../engine/mastery';
import { nearMissLine, type NearMiss, type RankResult } from '../engine/ranks';
import { profileBadges, CATEGORY_IDS } from '../engine/badges';

export interface Settings {
  sound: boolean;
  music: boolean;
  reducedMotion: boolean;
}

export interface DailyState {
  lastPlayed: string | null;
  streak: number;
}

export interface Lifetime {
  runs: number;
  answered: number;
  correct: number;
  bestStreak: number;
}

export interface RunInput {
  categoryId: PoolId;
  durationSec: number;
  mode: 'blitz' | 'daily';
  dateKey?: string;
  practice?: boolean;
  score: number;
  answered: number;
  correct: number;
  bestStreak: number;
  rank: RankResult;
  runBadgeIds: string[];
}

export interface MasteryChange {
  categoryId: CategoryId;
  before: MasteryState;
  after: MasteryState;
  xp: number;
}

export interface RunRecord {
  isPB: boolean;
  previousBest: number;
  bestKey: string;
  nearMiss: NearMiss;
  newBadges: string[];
  xpGained: number;
  masteryChanges: MasteryChange[];
  dailyStreak: number;
  practice: boolean;
}

interface ProfileState {
  settings: Settings;
  /** §5.5 — keys like "science:60", "all:90", "daily:2026-07-10". */
  bests: Record<string, number>;
  mastery: Record<string, MasteryState>;
  badges: string[];
  daily: DailyState;
  lifetime: Lifetime;

  recordRun(input: RunInput): RunRecord;
  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): void;
  resetAll(): void;

  bestFor(key: string): number;
  masteryFor(categoryId: CategoryId): MasteryState;
  hasPlayedDailyToday(): boolean;
}

const initialData = {
  settings: { sound: true, music: false, reducedMotion: false } satisfies Settings,
  bests: {} as Record<string, number>,
  mastery: {} as Record<string, MasteryState>,
  badges: [] as string[],
  daily: { lastPlayed: null, streak: 0 } satisfies DailyState,
  lifetime: { runs: 0, answered: 0, correct: 0, bestStreak: 0 } satisfies Lifetime,
};

export function bestKeyFor(input: Pick<RunInput, 'categoryId' | 'durationSec' | 'mode' | 'dateKey'>): string {
  return input.mode === 'daily'
    ? `daily:${input.dateKey ?? todayKey()}`
    : `${input.categoryId}:${input.durationSec}`;
}

function yesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set, get) => ({
      ...initialData,

      recordRun(input) {
        const state = get();
        const practice = input.practice ?? false;
        const bestKey = bestKeyFor(input);
        const previousBest = state.bests[bestKey] ?? 0;
        const beatBest = input.score > previousBest;
        const isPB = beatBest && !practice;

        // §3.8 — daily play streak: any completed run counts for today.
        const today = todayKey();
        let dailyStreak = state.daily.streak;
        if (state.daily.lastPlayed !== today) {
          dailyStreak = state.daily.lastPlayed === yesterdayKey() ? dailyStreak + 1 : 1;
        }

        // §3.11 — XP: score ÷ 10; All Mixed / Daily splits evenly across categories.
        const xpGained = xpFromScore(input.score);
        const targets: CategoryId[] =
          input.categoryId === 'all' ? CATEGORY_IDS : [input.categoryId];
        const perCategoryXp =
          targets.length > 1 ? Math.floor(xpGained / targets.length) : xpGained;
        const mastery = { ...state.mastery };
        const masteryChanges: MasteryChange[] = targets.map((categoryId) => {
          const before = mastery[categoryId] ?? INITIAL_MASTERY;
          const after = addXp(before, perCategoryXp).state;
          mastery[categoryId] = after;
          return { categoryId, before, after, xp: perCategoryXp };
        });

        const lifetime: Lifetime = {
          runs: state.lifetime.runs + 1,
          answered: state.lifetime.answered + input.answered,
          correct: state.lifetime.correct + input.correct,
          bestStreak: Math.max(state.lifetime.bestStreak, input.bestStreak),
        };

        const masteryLevels = Object.fromEntries(
          CATEGORY_IDS.map((id) => [id, (mastery[id] ?? INITIAL_MASTERY).level])
        ) as Partial<Record<CategoryId, number>>;
        const candidates = [
          ...input.runBadgeIds,
          ...profileBadges({
            totalRuns: lifetime.runs,
            rank: input.rank,
            dailyStreak,
            masteryLevels,
          }),
        ];
        const newBadges = [...new Set(candidates)].filter((id) => !state.badges.includes(id));

        const bests = { ...state.bests };
        if (!practice && beatBest) bests[bestKey] = input.score;
        // Daily official attempt: record even a non-best score so the day is marked played.
        if (input.mode === 'daily' && !practice && !(bestKey in bests)) {
          bests[bestKey] = input.score;
        }

        // §3.9.4 — a practice run never claims "NEW PERSONAL BEST".
        const nearMiss: NearMiss =
          practice && beatBest
            ? {
                type: 'close',
                text: `Practice run — today's official score: ${previousBest.toLocaleString()}`,
              }
            : nearMissLine(input.score, previousBest, input.durationSec);

        set({
          bests,
          mastery,
          badges: [...state.badges, ...newBadges],
          daily: { lastPlayed: today, streak: dailyStreak },
          lifetime,
        });

        return {
          isPB,
          previousBest,
          bestKey,
          nearMiss,
          newBadges,
          xpGained,
          masteryChanges,
          dailyStreak,
          practice,
        };
      },

      setSetting(key, value) {
        set((s) => ({ settings: { ...s.settings, [key]: value } }));
      },

      resetAll() {
        set({ ...initialData, settings: get().settings });
      },

      bestFor(key) {
        return get().bests[key] ?? 0;
      },

      masteryFor(categoryId) {
        return get().mastery[categoryId] ?? INITIAL_MASTERY;
      },

      hasPlayedDailyToday() {
        return `daily:${todayKey()}` in get().bests;
      },
    }),
    {
      name: 'blitz-trivia-profile',
      version: 1,
      partialize: (s) => ({
        settings: s.settings,
        bests: s.bests,
        mastery: s.mastery,
        badges: s.badges,
        daily: s.daily,
        lifetime: s.lifetime,
      }),
    }
  )
);
