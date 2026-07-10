import { describe, expect, it } from 'vitest';
import { multiplierForStreak, questionScore, speedBonus } from '../scoring';

describe('speedBonus (§3.6)', () => {
  it('+50 under 3s, +25 under 5s, 0 otherwise', () => {
    expect(speedBonus(0)).toBe(50);
    expect(speedBonus(2999)).toBe(50);
    expect(speedBonus(3000)).toBe(25);
    expect(speedBonus(4999)).toBe(25);
    expect(speedBonus(5000)).toBe(0);
    expect(speedBonus(60_000)).toBe(0);
  });
});

describe('multiplierForStreak (§3.6)', () => {
  it('maps streak bands to ×1/×2/×3/×5', () => {
    expect(multiplierForStreak(0)).toBe(1);
    expect(multiplierForStreak(2)).toBe(1);
    expect(multiplierForStreak(3)).toBe(2);
    expect(multiplierForStreak(5)).toBe(2);
    expect(multiplierForStreak(6)).toBe(3);
    expect(multiplierForStreak(9)).toBe(3);
    expect(multiplierForStreak(10)).toBe(5);
    expect(multiplierForStreak(25)).toBe(5);
  });
});

describe('questionScore (§3.6, §3.7)', () => {
  it('easy, slow, no streak = 100', () => {
    expect(questionScore({ difficulty: 1, answerMs: 6000, streak: 1 })).toBe(100);
  });

  it('medium fast answer with ×2 combo = (150+50)×2 = 400', () => {
    expect(questionScore({ difficulty: 2, answerMs: 1500, streak: 4 })).toBe(400);
  });

  it('hard + fast + 10-streak = (200+50)×5 = 1250', () => {
    expect(questionScore({ difficulty: 3, answerMs: 1000, streak: 10 })).toBe(1250);
  });

  it('golden triples and stacks with combo', () => {
    expect(questionScore({ difficulty: 1, answerMs: 6000, streak: 0, golden: true })).toBe(300);
    expect(questionScore({ difficulty: 3, answerMs: 1000, streak: 10, golden: true })).toBe(3750);
  });

  it('frenzy doubles and stacks with golden (the jackpot)', () => {
    expect(
      questionScore({ difficulty: 3, answerMs: 1000, streak: 10, golden: true, frenzy: true })
    ).toBe(7500);
  });
});
