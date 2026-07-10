import { motion } from 'framer-motion';
import type { CategoryMeta } from '../../data/categories';
import { masteryProgress, type MasteryState } from '../../engine/mastery';

interface CategoryTileProps {
  category: CategoryMeta;
  mastery: MasteryState;
  best: number;
  onPick: () => void;
}

/** §4.2 — emoji, name, mastery ring, personal best; tilts on hover, squashes on press. */
export default function CategoryTile({ category, mastery, best, onPick }: CategoryTileProps) {
  const progress = masteryProgress(mastery);
  const r = 26;
  const circumference = 2 * Math.PI * r;

  return (
    <motion.button
      whileHover={{ rotate: -1.5, scale: 1.03 }}
      whileTap={{ scale: 0.94, y: 3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      onClick={onPick}
      style={{ '--cat-color': category.color } as React.CSSProperties}
      className="flex flex-col items-center gap-1.5 rounded-[24px] border-4 border-cat bg-white/10 px-3 py-4 shadow-[0_6px_0_rgba(0,0,0,0.3)]"
      aria-label={`${category.name} — level ${mastery.level}${best > 0 ? `, best score ${best}` : ''}`}
    >
      <span className="relative grid h-16 w-16 place-items-center">
        <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="5" />
          <circle
            cx="32"
            cy="32"
            r={r}
            fill="none"
            stroke={category.color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
          />
        </svg>
        <span className="text-3xl" aria-hidden="true">
          {category.emoji}
        </span>
        <span
          className="absolute -bottom-1 -right-1 grid h-6 w-6 place-items-center rounded-full border-2 border-[#1A0B3D] font-display text-xs font-bold text-[#1A0B3D]"
          style={{ backgroundColor: category.color }}
        >
          {mastery.level}
        </span>
      </span>
      <span className="font-display text-sm font-semibold leading-tight">{category.name}</span>
      <span className="text-xs text-white/60">
        {best > 0 ? `Best ${best.toLocaleString()}` : 'Not played yet'}
      </span>
    </motion.button>
  );
}
