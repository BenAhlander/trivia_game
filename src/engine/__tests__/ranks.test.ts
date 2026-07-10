import { describe, expect, it } from 'vitest';
import { nearMissLine, nextRankInfo, rankForScore, rankThresholds } from '../ranks';

describe('rankThresholds (§3.9)', () => {
  it('uses the spec thresholds at 60s', () => {
    expect(rankThresholds(60)).toEqual([1000, 2500, 4500, 7000, 10000]);
  });

  it('scales linearly with duration', () => {
    expect(rankThresholds(120)).toEqual([2000, 5000, 9000, 14000, 20000]);
    expect(rankThresholds(90)).toEqual([1500, 3750, 6750, 10500, 15000]);
  });
});

describe('rankForScore', () => {
  it('maps scores to medals at 60s', () => {
    expect(rankForScore(0, 60)).toBe('none');
    expect(rankForScore(999, 60)).toBe('none');
    expect(rankForScore(1000, 60)).toBe('bronze');
    expect(rankForScore(2500, 60)).toBe('silver');
    expect(rankForScore(4499, 60)).toBe('silver');
    expect(rankForScore(4500, 60)).toBe('gold');
    expect(rankForScore(7000, 60)).toBe('diamond');
    expect(rankForScore(10000, 60)).toBe('legend');
    expect(rankForScore(99999, 60)).toBe('legend');
  });
});

describe('nextRankInfo', () => {
  it('finds the nearest rank above the score', () => {
    expect(nextRankInfo(0, 60)).toEqual({ rank: 'bronze', pointsAway: 1000 });
    expect(nextRankInfo(4400, 60)).toEqual({ rank: 'gold', pointsAway: 100 });
    expect(nextRankInfo(10000, 60)).toBeNull();
  });
});

describe('nearMissLine (§3.9.4 — always exactly one line)', () => {
  it('new personal best (including the first ever run)', () => {
    expect(nearMissLine(3000, 2500, 60).type).toBe('pb');
    expect(nearMissLine(100, 0, 60).type).toBe('pb');
  });

  it('within 20% of best → "points from your best"', () => {
    const line = nearMissLine(4000, 4800, 60);
    expect(line.type).toBe('close');
    expect(line.text).toContain('800');
  });

  it('otherwise → distance to nearest rank', () => {
    const line = nearMissLine(2000, 9000, 60);
    expect(line.type).toBe('rank');
    expect(line.text).toContain('500');
    expect(line.text).toContain('Silver');
  });

  it('score of 0 on a fresh profile points to Bronze', () => {
    const line = nearMissLine(0, 0, 60);
    expect(line.type).toBe('rank');
    expect(line.text).toContain('Bronze');
  });

  it('LEGEND score below a monster best falls back to best-gap', () => {
    const line = nearMissLine(11000, 20000, 60);
    expect(line.type).toBe('close');
  });
});
