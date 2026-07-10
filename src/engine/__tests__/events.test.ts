import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../rng';
import {
  FRENZY_TRIGGER_STREAK,
  GOLDEN_CHANCE,
  rollEvents,
  shouldTriggerFrenzy,
  TIME_BONUS_CHANCE,
  timeReward,
} from '../events';

describe('rollEvents (§3.7)', () => {
  it('is deterministic for a given seed (Daily Mix fairness)', () => {
    const a = mulberry32(2026);
    const b = mulberry32(2026);
    for (let i = 0; i < 200; i++) expect(rollEvents(a)).toEqual(rollEvents(b));
  });

  it('event frequencies land near 8% golden / 10% time bonus', () => {
    const rng = mulberry32(555);
    const n = 20_000;
    let golden = 0;
    let time = 0;
    for (let i = 0; i < n; i++) {
      const e = rollEvents(rng);
      if (e.golden) golden++;
      if (e.timeBonus) time++;
    }
    expect(golden / n).toBeGreaterThan(GOLDEN_CHANCE - 0.02);
    expect(golden / n).toBeLessThan(GOLDEN_CHANCE + 0.02);
    expect(time / n).toBeGreaterThan(TIME_BONUS_CHANCE - 0.02);
    expect(time / n).toBeLessThan(TIME_BONUS_CHANCE + 0.02);
  });
});

describe('shouldTriggerFrenzy (§3.7)', () => {
  it('triggers at streak 8, once per run', () => {
    expect(shouldTriggerFrenzy(7, false)).toBe(false);
    expect(shouldTriggerFrenzy(FRENZY_TRIGGER_STREAK, false)).toBe(true);
    expect(shouldTriggerFrenzy(12, false)).toBe(true);
    expect(shouldTriggerFrenzy(12, true)).toBe(false);
  });
});

describe('timeReward (§3.7, P5)', () => {
  it('grants +3s on a time-bonus question', () => {
    expect(timeReward(1, true)).toBe(3);
  });

  it('grants +1s at streak ≥ 3', () => {
    expect(timeReward(2, false)).toBe(0);
    expect(timeReward(3, false)).toBe(1);
    expect(timeReward(11, false)).toBe(1);
  });

  it('stacks: time bonus + streak reward = 4s', () => {
    expect(timeReward(5, true)).toBe(4);
  });
});
