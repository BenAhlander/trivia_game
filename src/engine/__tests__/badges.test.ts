import { describe, expect, it } from 'vitest';
import { BADGES, profileBadges, runBadges } from '../badges';

describe('BADGES (§3.10)', () => {
  it('contains the full MVP set (8 kinds, category master ×6 → 13 total)', () => {
    expect(BADGES).toHaveLength(13);
    const ids = BADGES.map((b) => b.id);
    expect(ids).toContain('first-run');
    expect(ids).toContain('streak-10');
    expect(ids).toContain('streak-20');
    expect(ids).toContain('speed-demon');
    expect(ids).toContain('perfect-10');
    expect(ids).toContain('daily-7');
    expect(ids).toContain('legend');
    expect(ids).toContain('category-lv5-science');
  });
});

describe('runBadges', () => {
  it('awards streak and speed badges from run facts', () => {
    expect(runBadges({ bestStreak: 10, fastCorrect: 3, perfectTen: false })).toEqual([
      'streak-10',
    ]);
    expect(runBadges({ bestStreak: 21, fastCorrect: 10, perfectTen: true })).toEqual([
      'streak-10',
      'streak-20',
      'speed-demon',
      'perfect-10',
    ]);
    expect(runBadges({ bestStreak: 2, fastCorrect: 0, perfectTen: false })).toEqual([]);
  });
});

describe('profileBadges', () => {
  it('awards first-run, legend, daily-7 and category mastery', () => {
    expect(
      profileBadges({ totalRuns: 1, rank: 'legend', dailyStreak: 7, masteryLevels: { science: 5 } })
    ).toEqual(['first-run', 'legend', 'daily-7', 'category-lv5-science']);
    expect(
      profileBadges({ totalRuns: 0, rank: 'none', dailyStreak: 1, masteryLevels: {} })
    ).toEqual([]);
  });
});
