import type { Difficulty, Question } from './types';
import { shuffle, type RNG } from './rng';

/** §5.4 — the first questions are always easy: hook the player fast. */
export const OPENING_EASY_COUNT = 3;

/** §3.3 — target difficulty mix for the rest of the run. */
export const DIFFICULTY_WEIGHTS: Record<Difficulty, number> = {
  1: 0.5,
  2: 0.35,
  3: 0.15,
};

/**
 * Orders the entire pool for a run: 3 easy openers, then weighted-random by
 * difficulty. The pool is served without replacement, so a question can never
 * repeat within a run (pools are ≥120; a run uses ~15–50). Deterministic for
 * a given RNG — Daily Mix players all get the same sequence.
 */
export function buildQueue(pool: readonly Question[], rng: RNG): Question[] {
  const buckets: Record<Difficulty, Question[]> = {
    1: shuffle(pool.filter((q) => q.difficulty === 1), rng),
    2: shuffle(pool.filter((q) => q.difficulty === 2), rng),
    3: shuffle(pool.filter((q) => q.difficulty === 3), rng),
  };

  const queue: Question[] = [];
  for (let i = 0; i < OPENING_EASY_COUNT; i++) {
    const q = buckets[1].pop() ?? buckets[2].pop() ?? buckets[3].pop();
    if (q) queue.push(q);
  }

  const remaining = () => buckets[1].length + buckets[2].length + buckets[3].length;
  while (remaining() > 0) {
    const available = ([1, 2, 3] as Difficulty[]).filter((d) => buckets[d].length > 0);
    const weightSum = available.reduce((s, d) => s + DIFFICULTY_WEIGHTS[d], 0);
    let roll = rng() * weightSum;
    let picked = available[available.length - 1];
    for (const d of available) {
      roll -= DIFFICULTY_WEIGHTS[d];
      if (roll <= 0) {
        picked = d;
        break;
      }
    }
    queue.push(buckets[picked].pop()!);
  }
  return queue;
}

export interface ShuffledOptions {
  options: string[];
  correctIndex: number;
}

/**
 * §5.3 — options are shuffled at serve time so the stored correctIndex
 * position never leaks a pattern. Seeded, so Daily Mix is identical for all.
 */
export function shuffleOptions(q: Question, rng: RNG): ShuffledOptions {
  const order = shuffle(
    q.options.map((_, i) => i),
    rng
  );
  return {
    options: order.map((i) => q.options[i]),
    correctIndex: order.indexOf(q.correctIndex),
  };
}
