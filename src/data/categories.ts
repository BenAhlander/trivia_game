import type { CategoryId, PoolId } from '../engine/types';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  emoji: string;
  color: string;
}

/** §3.3 — the six MVP categories and their theme colors. */
export const CATEGORIES: CategoryMeta[] = [
  { id: 'pop-culture', name: 'Pop Culture', emoji: '🎬', color: '#FF2E93' },
  { id: 'science', name: 'Science', emoji: '🧪', color: '#00E5FF' },
  { id: 'geography', name: 'Geography', emoji: '🌍', color: '#7CFF4A' },
  { id: 'sports', name: 'Sports', emoji: '🏆', color: '#FF9F1C' },
  { id: 'art-literature', name: 'Art & Literature', emoji: '🎨', color: '#B14CFF' },
  { id: 'history', name: 'History', emoji: '🏛️', color: '#FFD60A' },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export interface PoolMeta {
  id: PoolId;
  name: string;
  emoji: string;
  color: string;
}

export const ALL_MIXED: PoolMeta = {
  id: 'all',
  name: 'All Mixed',
  emoji: '🌀',
  color: '#FF6BD6',
};

export function poolMeta(id: PoolId): PoolMeta {
  return id === 'all' ? ALL_MIXED : CATEGORY_MAP[id];
}
