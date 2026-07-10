export const RANK_IDS = ['bronze', 'silver', 'gold', 'diamond', 'legend'] as const;
export type RankId = (typeof RANK_IDS)[number];
/** 'none' = below Bronze — the run still counts, there's just no medal. */
export type RankResult = RankId | 'none';

export const RANK_LABELS: Record<RankResult, string> = {
  none: 'No Medal',
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  diamond: 'Diamond',
  legend: 'LEGEND',
};

export const RANK_EMOJI: Record<RankResult, string> = {
  none: '🎖️',
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  diamond: '💎',
  legend: '👑',
};

/** §3.9 — thresholds for a 60s run; longer runs scale linearly. */
const THRESHOLDS_60 = [1000, 2500, 4500, 7000, 10000];

export function rankThresholds(durationSec: number): number[] {
  const scale = durationSec / 60;
  return THRESHOLDS_60.map((t) => Math.round(t * scale));
}

export function rankForScore(score: number, durationSec: number): RankResult {
  const thresholds = rankThresholds(durationSec);
  let rank: RankResult = 'none';
  RANK_IDS.forEach((id, i) => {
    if (score >= thresholds[i]) rank = id;
  });
  return rank;
}

export interface NextRank {
  rank: RankId;
  pointsAway: number;
}

export function nextRankInfo(score: number, durationSec: number): NextRank | null {
  const thresholds = rankThresholds(durationSec);
  for (let i = 0; i < RANK_IDS.length; i++) {
    if (score < thresholds[i]) return { rank: RANK_IDS[i], pointsAway: thresholds[i] - score };
  }
  return null;
}

export type NearMissType = 'pb' | 'close' | 'rank';

export interface NearMiss {
  type: NearMissType;
  text: string;
}

/**
 * §3.9.4 — the results screen always shows exactly one line:
 *  - new personal best (confetti moment), or
 *  - "only N points from your best" when within 20% of it, or
 *  - distance to the nearest rank threshold above the score.
 */
export function nearMissLine(
  score: number,
  previousBest: number,
  durationSec: number
): NearMiss {
  if (score > previousBest) return { type: 'pb', text: '🎉 NEW PERSONAL BEST!' };
  const gap = previousBest - score;
  if (previousBest > 0 && score >= previousBest * 0.8) {
    return { type: 'close', text: `Only ${gap.toLocaleString()} points from your best!` };
  }
  const next = nextRankInfo(score, durationSec);
  if (next) {
    return {
      type: 'rank',
      text: `${next.pointsAway.toLocaleString()} points to ${RANK_LABELS[next.rank]} rank!`,
    };
  }
  return { type: 'close', text: `Only ${gap.toLocaleString()} points from your best!` };
}
