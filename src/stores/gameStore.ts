import { create } from 'zustand';
import type { PoolId, Question } from '../engine/types';
import { buildQueue, shuffleOptions } from '../engine/questionQueue';
import { advanceStreak, INITIAL_STREAK, streakStage, type StreakState } from '../engine/streak';
import { multiplierForStreak, questionScore, type Multiplier } from '../engine/scoring';
import {
  FRENZY_DURATION_MS,
  rollEvents,
  shouldTriggerFrenzy,
  timeReward,
} from '../engine/events';
import { mulberry32, type RNG } from '../engine/rng';
import { rankForScore, type RankResult } from '../engine/ranks';
import { runBadges } from '../engine/badges';
import { BADGE_MAP } from '../engine/badges';
import { loadPool } from '../data/loadQuestions';
import { sound } from '../audio/soundEngine';
import { useProfileStore, type RunRecord } from './profileStore';

export type GamePhase =
  | 'idle'
  | 'loading'
  | 'countdown'
  | 'running'
  | 'paused'
  | 'finished';

export interface RunConfig {
  categoryId: PoolId;
  durationSec: 60 | 90 | 120;
  mode: 'blitz' | 'daily';
  seed: number;
  dateKey?: string;
  practice?: boolean;
}

export interface ActiveQuestion {
  question: Question;
  options: string[];
  correctIndex: number;
  golden: boolean;
  timeBonus: boolean;
  shownAt: number;
  index: number;
}

export interface AnswerFeedback {
  correct: boolean;
  selectedIndex: number;
  correctIndex: number;
  pointsEarned: number;
  timeAddedSec: number;
  streak: number;
  streakBroke: boolean;
  lostStreak: number;
  milestone: 3 | 6 | 10 | null;
  frenzyStarted: boolean;
}

export interface RunStats {
  answered: number;
  correct: number;
  fastestMs: number | null;
  fastCorrect: number;
  firstTenCorrect: number;
}

export interface RunSummary {
  config: RunConfig;
  score: number;
  answered: number;
  correct: number;
  bestStreak: number;
  fastestMs: number | null;
  rank: RankResult;
  runBadgeIds: string[];
  record: RunRecord;
}

export interface Toast {
  id: number;
  emoji: string;
  text: string;
}

const EMPTY_STATS: RunStats = {
  answered: 0,
  correct: 0,
  fastestMs: null,
  fastCorrect: 0,
  firstTenCorrect: 0,
};

/** §3.5 — feedback windows before auto-advance. */
export const ADVANCE_DELAY_CORRECT_MS = 400;
export const ADVANCE_DELAY_WRONG_MS = 900;

let toastId = 0;
let advanceTimer: ReturnType<typeof setTimeout> | null = null;

interface GameState {
  phase: GamePhase;
  config: RunConfig | null;
  queue: Question[];
  queueIndex: number;
  rng: RNG | null;
  current: ActiveQuestion | null;
  feedback: AnswerFeedback | null;
  locked: boolean;
  score: number;
  streak: StreakState;
  multiplier: Multiplier;
  endsAt: number;
  pausedRemainingMs: number | null;
  pausedFrenzyMs: number;
  pendingAdvance: boolean;
  frenzyUsed: boolean;
  frenzyUntil: number;
  stats: RunStats;
  runBadgeIds: string[];
  toasts: Toast[];
  summary: RunSummary | null;

  prepareRun(config: RunConfig): Promise<void>;
  startRun(): void;
  serveNext(): void;
  answer(index: number): void;
  pause(): void;
  resume(): void;
  endRun(): void;
  quit(): void;
  playAgain(): Promise<void>;
  dismissToast(id: number): void;
}

function clearAdvanceTimer() {
  if (advanceTimer) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
}

export const useGameStore = create<GameState>()((set, get) => ({
  phase: 'idle',
  config: null,
  queue: [],
  queueIndex: 0,
  rng: null,
  current: null,
  feedback: null,
  locked: false,
  score: 0,
  streak: INITIAL_STREAK,
  multiplier: 1,
  endsAt: 0,
  pausedRemainingMs: null,
  pausedFrenzyMs: 0,
  pendingAdvance: false,
  frenzyUsed: false,
  frenzyUntil: 0,
  stats: EMPTY_STATS,
  runBadgeIds: [],
  toasts: [],
  summary: null,

  async prepareRun(config) {
    clearAdvanceTimer();
    set({
      phase: 'loading',
      config,
      queue: [],
      queueIndex: 0,
      rng: null,
      current: null,
      feedback: null,
      locked: false,
      score: 0,
      streak: INITIAL_STREAK,
      multiplier: 1,
      endsAt: 0,
      pausedRemainingMs: null,
      pausedFrenzyMs: 0,
      pendingAdvance: false,
      frenzyUsed: false,
      frenzyUntil: 0,
      stats: EMPTY_STATS,
      runBadgeIds: [],
      toasts: [],
      summary: null,
    });
    const pool = await loadPool(config.categoryId);
    const rng = mulberry32(config.seed);
    const queue = buildQueue(pool, rng);
    set({ queue, rng, phase: 'countdown' });
  },

  startRun() {
    const { config, phase } = get();
    if (!config || phase !== 'countdown') return;
    set({ phase: 'running', endsAt: Date.now() + config.durationSec * 1000 });
    get().serveNext();
  },

  serveNext() {
    const { queue, rng } = get();
    let { queueIndex } = get();
    if (!rng || queue.length === 0) return;
    // Practically unreachable (pool ≥120 per category), but never crash:
    if (queueIndex >= queue.length) queueIndex = 0;
    const question = queue[queueIndex];
    const events = rollEvents(rng);
    const { options, correctIndex } = shuffleOptions(question, rng);
    set({
      current: {
        question,
        options,
        correctIndex,
        golden: events.golden,
        timeBonus: events.timeBonus,
        shownAt: Date.now(),
        index: queueIndex,
      },
      queueIndex: queueIndex + 1,
      feedback: null,
      locked: false,
      pendingAdvance: false,
    });
    if (events.golden) sound.golden();
  },

  answer(index) {
    const s = get();
    if (!s.current || s.locked || s.phase !== 'running' || !s.config) return;
    const now = Date.now();
    const current = s.current;
    const correct = index === current.correctIndex;
    const answerMs = Math.max(0, now - current.shownAt);
    const streakRes = advanceStreak(s.streak, correct);
    const frenzyActive = now < s.frenzyUntil;

    let pointsEarned = 0;
    let timeAddedSec = 0;
    let frenzyStarted = false;

    if (correct) {
      pointsEarned = questionScore({
        difficulty: current.question.difficulty,
        answerMs,
        streak: streakRes.state.current,
        golden: current.golden,
        frenzy: frenzyActive,
      });
      timeAddedSec = timeReward(streakRes.state.current, current.timeBonus);
      frenzyStarted = shouldTriggerFrenzy(streakRes.state.current, s.frenzyUsed);
    }

    const stats: RunStats = {
      answered: s.stats.answered + 1,
      correct: s.stats.correct + (correct ? 1 : 0),
      fastestMs: correct
        ? s.stats.fastestMs === null
          ? answerMs
          : Math.min(s.stats.fastestMs, answerMs)
        : s.stats.fastestMs,
      fastCorrect: s.stats.fastCorrect + (correct && answerMs < 2000 ? 1 : 0),
      firstTenCorrect:
        s.stats.firstTenCorrect + (correct && s.stats.answered < 10 ? 1 : 0),
    };

    // §3.10 — mid-run badge unlocks surface instantly as a toast.
    const owned = useProfileStore.getState().badges;
    const earned = runBadges({
      bestStreak: streakRes.state.best,
      fastCorrect: stats.fastCorrect,
      perfectTen: stats.answered >= 10 && stats.firstTenCorrect === 10,
    }).filter((id) => !s.runBadgeIds.includes(id) && !owned.includes(id));
    const toasts = [
      ...s.toasts,
      ...earned.map((id) => ({
        id: ++toastId,
        emoji: BADGE_MAP[id]?.emoji ?? '🏅',
        text: `Badge unlocked: ${BADGE_MAP[id]?.name ?? id}`,
      })),
    ];

    set({
      score: s.score + pointsEarned,
      streak: streakRes.state,
      multiplier: multiplierForStreak(streakRes.state.current),
      endsAt: s.endsAt + timeAddedSec * 1000,
      frenzyUsed: s.frenzyUsed || frenzyStarted,
      frenzyUntil: frenzyStarted ? now + FRENZY_DURATION_MS : s.frenzyUntil,
      stats,
      runBadgeIds: [...s.runBadgeIds, ...earned],
      toasts,
      feedback: {
        correct,
        selectedIndex: index,
        correctIndex: current.correctIndex,
        pointsEarned,
        timeAddedSec,
        streak: streakRes.state.current,
        streakBroke: streakRes.broke,
        lostStreak: streakRes.lostStreak,
        milestone: streakRes.milestone,
        frenzyStarted,
      },
      locked: true,
    });

    // §4.4 — feedback sound within the same tick (<100ms perceived).
    if (correct) {
      sound.correct(streakRes.state.current);
      if (streakRes.milestone) sound.milestone(streakStage(streakRes.state.current));
      if (frenzyStarted) sound.frenzy();
      if (timeAddedSec >= 3) sound.timeBonus();
    } else {
      sound.wrong();
    }

    clearAdvanceTimer();
    const delay = correct ? ADVANCE_DELAY_CORRECT_MS : ADVANCE_DELAY_WRONG_MS;
    advanceTimer = setTimeout(() => {
      advanceTimer = null;
      const g = get();
      if (g.phase === 'running') g.serveNext();
      else if (g.phase === 'paused') set({ pendingAdvance: true });
    }, delay);
  },

  pause() {
    const s = get();
    if (s.phase !== 'running') return;
    clearAdvanceTimer();
    set({
      phase: 'paused',
      pausedRemainingMs: Math.max(0, s.endsAt - Date.now()),
      pausedFrenzyMs: Math.max(0, s.frenzyUntil - Date.now()),
      // If we paused mid-feedback, advance on resume.
      pendingAdvance: s.feedback !== null,
    });
  },

  resume() {
    const s = get();
    if (s.phase !== 'paused') return;
    const now = Date.now();
    set({
      phase: 'running',
      endsAt: now + (s.pausedRemainingMs ?? 0),
      frenzyUntil: s.pausedFrenzyMs > 0 ? now + s.pausedFrenzyMs : 0,
      pausedRemainingMs: null,
      pausedFrenzyMs: 0,
    });
    if (s.pendingAdvance) {
      get().serveNext();
    } else if (s.current) {
      // Reset the speed-bonus clock — the player wasn't looking at the question.
      set({ current: { ...s.current, shownAt: now } });
    }
  },

  endRun() {
    const s = get();
    if (s.phase !== 'running' && s.phase !== 'paused') return;
    clearAdvanceTimer();
    if (!s.config) return;
    const rank = rankForScore(s.score, s.config.durationSec);
    const record = useProfileStore.getState().recordRun({
      categoryId: s.config.categoryId,
      durationSec: s.config.durationSec,
      mode: s.config.mode,
      dateKey: s.config.dateKey,
      practice: s.config.practice,
      score: s.score,
      answered: s.stats.answered,
      correct: s.stats.correct,
      bestStreak: s.streak.best,
      rank,
      runBadgeIds: s.runBadgeIds,
    });
    set({
      phase: 'finished',
      current: null,
      feedback: null,
      locked: true,
      summary: {
        config: s.config,
        score: s.score,
        answered: s.stats.answered,
        correct: s.stats.correct,
        bestStreak: s.streak.best,
        fastestMs: s.stats.fastestMs,
        rank,
        runBadgeIds: s.runBadgeIds,
        record,
      },
    });
  },

  quit() {
    clearAdvanceTimer();
    set({ phase: 'idle', config: null, current: null, feedback: null, toasts: [] });
  },

  async playAgain() {
    const { summary } = get();
    if (!summary) return;
    const prev = summary.config;
    // §3.2 — Play Again keeps the settings; a Daily replay becomes practice.
    const config: RunConfig =
      prev.mode === 'daily'
        ? { ...prev, practice: true }
        : { ...prev, seed: Math.floor(Math.random() * 0xffffffff) >>> 0 };
    await get().prepareRun(config);
  },

  dismissToast(id) {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },
}));

/** Remaining run time in ms — derived, never stored (§5.4). */
export function remainingMs(state: Pick<GameState, 'phase' | 'endsAt' | 'pausedRemainingMs'>): number {
  if (state.phase === 'paused') return state.pausedRemainingMs ?? 0;
  return Math.max(0, state.endsAt - Date.now());
}
