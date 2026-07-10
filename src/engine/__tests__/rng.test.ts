import { describe, expect, it } from 'vitest';
import { dateSeed, hashString, mulberry32, shuffle, todayKey } from '../rng';

describe('mulberry32', () => {
  it('is deterministic for a given seed', () => {
    const a = mulberry32(1234);
    const b = mulberry32(1234);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('produces different sequences for different seeds', () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    const seqA = Array.from({ length: 10 }, a);
    const seqB = Array.from({ length: 10 }, b);
    expect(seqA).not.toEqual(seqB);
  });

  it('stays in [0, 1)', () => {
    const rng = mulberry32(42);
    for (let i = 0; i < 10_000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('is roughly uniform', () => {
    const rng = mulberry32(7);
    let sum = 0;
    const n = 10_000;
    for (let i = 0; i < n; i++) sum += rng();
    expect(sum / n).toBeGreaterThan(0.47);
    expect(sum / n).toBeLessThan(0.53);
  });
});

describe('hashString / dateSeed', () => {
  it('same input → same seed', () => {
    expect(hashString('2026-07-10')).toBe(hashString('2026-07-10'));
    expect(dateSeed('2026-07-10')).toBe(dateSeed('2026-07-10'));
  });

  it('different dates → different seeds', () => {
    expect(dateSeed('2026-07-10')).not.toBe(dateSeed('2026-07-11'));
  });
});

describe('todayKey', () => {
  it('formats YYYY-MM-DD with zero padding', () => {
    expect(todayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayKey(new Date(2026, 11, 25))).toBe('2026-12-25');
  });
});

describe('shuffle', () => {
  it('is deterministic with a seeded rng and does not mutate input', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const copy = [...input];
    const a = shuffle(input, mulberry32(99));
    const b = shuffle(input, mulberry32(99));
    expect(a).toEqual(b);
    expect(input).toEqual(copy);
    expect([...a].sort((x, y) => x - y)).toEqual(copy);
  });
});
