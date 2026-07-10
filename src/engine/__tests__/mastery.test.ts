import { describe, expect, it } from 'vitest';
import { addXp, INITIAL_MASTERY, masteryProgress, MAX_LEVEL, xpFromScore } from '../mastery';

describe('xpFromScore (§3.11)', () => {
  it('is score ÷ 10, floored', () => {
    expect(xpFromScore(4320)).toBe(432);
    expect(xpFromScore(9)).toBe(0);
  });
});

describe('addXp (§3.11 — level N needs 500×N XP)', () => {
  it('levels up when the bar fills, carrying overflow', () => {
    const r = addXp(INITIAL_MASTERY, 600); // L1 needs 500
    expect(r.state.level).toBe(2);
    expect(r.state.xp).toBe(100);
    expect(r.levelsGained).toBe(1);
  });

  it('can gain multiple levels at once', () => {
    const r = addXp(INITIAL_MASTERY, 500 + 1000 + 50); // through L1 and L2
    expect(r.state.level).toBe(3);
    expect(r.state.xp).toBe(50);
    expect(r.levelsGained).toBe(2);
  });

  it('caps at level 10', () => {
    const r = addXp({ level: 10, xp: 0 }, 999_999);
    expect(r.state.level).toBe(MAX_LEVEL);
  });
});

describe('masteryProgress', () => {
  it('is a 0..1 fraction of the current level bar', () => {
    expect(masteryProgress({ level: 3, xp: 750 })).toBe(0.5); // L3 needs 1500
    expect(masteryProgress({ level: 10, xp: 0 })).toBe(1);
  });
});
