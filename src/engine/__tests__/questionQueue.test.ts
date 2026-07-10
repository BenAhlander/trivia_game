import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../rng';
import { buildQueue, OPENING_EASY_COUNT, shuffleOptions } from '../questionQueue';
import type { Difficulty, Question } from '../types';

function makePool(easy: number, medium: number, hard: number): Question[] {
  const q = (i: number, difficulty: Difficulty): Question => ({
    id: `q-${difficulty}-${i}`,
    difficulty,
    text: `Question ${difficulty}-${i}?`,
    options: ['A', 'B', 'C', 'D'],
    correctIndex: i % 4,
  });
  return [
    ...Array.from({ length: easy }, (_, i) => q(i, 1)),
    ...Array.from({ length: medium }, (_, i) => q(i, 2)),
    ...Array.from({ length: hard }, (_, i) => q(i, 3)),
  ];
}

describe('buildQueue (§5.4)', () => {
  it('starts with 3 easy questions', () => {
    const queue = buildQueue(makePool(60, 42, 18), mulberry32(1));
    for (let i = 0; i < OPENING_EASY_COUNT; i++) {
      expect(queue[i].difficulty).toBe(1);
    }
  });

  it('serves every question exactly once (no repeats possible in a run)', () => {
    const pool = makePool(60, 42, 18);
    const queue = buildQueue(pool, mulberry32(2));
    expect(queue).toHaveLength(pool.length);
    expect(new Set(queue.map((q) => q.id)).size).toBe(pool.length);
  });

  it('is deterministic for a given seed', () => {
    const pool = makePool(60, 42, 18);
    const a = buildQueue(pool, mulberry32(2026)).map((q) => q.id);
    const b = buildQueue(pool, mulberry32(2026)).map((q) => q.id);
    expect(a).toEqual(b);
  });

  it('difficulty pacing skews easy in the early run', () => {
    // Across many seeds, the first 20 questions should be mostly easy.
    let easyCount = 0;
    const total = 50 * 20;
    for (let seed = 0; seed < 50; seed++) {
      const queue = buildQueue(makePool(60, 42, 18), mulberry32(seed));
      easyCount += queue.slice(0, 20).filter((q) => q.difficulty === 1).length;
    }
    expect(easyCount / total).toBeGreaterThan(0.4);
  });

  it('survives a pool with no easy questions', () => {
    const queue = buildQueue(makePool(0, 5, 5), mulberry32(3));
    expect(queue).toHaveLength(10);
  });
});

describe('shuffleOptions (§5.3)', () => {
  const question: Question = {
    id: 'x',
    difficulty: 1,
    text: 'Pick B',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 1,
  };

  it('keeps the correct answer tracked through the shuffle', () => {
    for (let seed = 0; seed < 100; seed++) {
      const { options, correctIndex } = shuffleOptions(question, mulberry32(seed));
      expect(options[correctIndex]).toBe('B');
      expect([...options].sort()).toEqual(['A', 'B', 'C', 'D']);
    }
  });

  it('is deterministic for a given seed', () => {
    expect(shuffleOptions(question, mulberry32(9))).toEqual(
      shuffleOptions(question, mulberry32(9))
    );
  });

  it('actually moves the answer around across seeds', () => {
    const positions = new Set<number>();
    for (let seed = 0; seed < 50; seed++) {
      positions.add(shuffleOptions(question, mulberry32(seed)).correctIndex);
    }
    expect(positions.size).toBe(4);
  });
});
