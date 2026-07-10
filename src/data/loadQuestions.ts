import type { CategoryId, PoolId, Question, QuestionFile } from '../engine/types';

/**
 * §5.1 — question JSON is code-split per category and lazy-imported, so the
 * initial bundle stays small and a run only pays for what it plays.
 */
const loaders: Record<CategoryId, () => Promise<{ default: unknown }>> = {
  'pop-culture': () => import('./questions/pop-culture.json'),
  science: () => import('./questions/science.json'),
  geography: () => import('./questions/geography.json'),
  sports: () => import('./questions/sports.json'),
  'art-literature': () => import('./questions/art-literature.json'),
  history: () => import('./questions/history.json'),
};

export const CATEGORY_IDS = Object.keys(loaders) as CategoryId[];

export async function loadCategoryQuestions(id: CategoryId): Promise<Question[]> {
  const mod = await loaders[id]();
  const file = mod.default as QuestionFile;
  return file.questions.map((q) => ({ ...q, category: file.category }));
}

export async function loadPool(id: PoolId): Promise<Question[]> {
  if (id === 'all') {
    const chunks = await Promise.all(CATEGORY_IDS.map(loadCategoryQuestions));
    return chunks.flat();
  }
  return loadCategoryQuestions(id);
}
