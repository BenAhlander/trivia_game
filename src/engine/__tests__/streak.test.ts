import { describe, expect, it } from 'vitest';
import { advanceStreak, INITIAL_STREAK, streakStage } from '../streak';

describe('advanceStreak (§3.8)', () => {
  it('increments on correct and tracks best', () => {
    let s = INITIAL_STREAK;
    for (let i = 1; i <= 5; i++) {
      const r = advanceStreak(s, true);
      s = r.state;
      expect(s.current).toBe(i);
      expect(s.best).toBe(i);
    }
  });

  it('reports milestones exactly at 3, 6 and 10', () => {
    let s = INITIAL_STREAK;
    const milestones: number[] = [];
    for (let i = 1; i <= 12; i++) {
      const r = advanceStreak(s, true);
      s = r.state;
      if (r.milestone) milestones.push(r.milestone);
    }
    expect(milestones).toEqual([3, 6, 10]);
  });

  it('breaking a streak resets current, keeps best, reports loss', () => {
    let s = INITIAL_STREAK;
    for (let i = 0; i < 8; i++) s = advanceStreak(s, true).state;
    const r = advanceStreak(s, false);
    expect(r.broke).toBe(true);
    expect(r.lostStreak).toBe(8);
    expect(r.state.current).toBe(0);
    expect(r.state.best).toBe(8);
  });

  it('a wrong answer at streak 0 does not report a break', () => {
    const r = advanceStreak(INITIAL_STREAK, false);
    expect(r.broke).toBe(false);
    expect(r.lostStreak).toBe(0);
  });
});

describe('streakStage', () => {
  it('maps streak to visual stages', () => {
    expect(streakStage(0)).toBe(0);
    expect(streakStage(2)).toBe(0);
    expect(streakStage(3)).toBe(1);
    expect(streakStage(5)).toBe(1);
    expect(streakStage(6)).toBe(2);
    expect(streakStage(9)).toBe(2);
    expect(streakStage(10)).toBe(3);
  });
});
