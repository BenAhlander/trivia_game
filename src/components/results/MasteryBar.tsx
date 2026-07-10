import { motion } from 'framer-motion';
import { CATEGORY_MAP } from '../../data/categories';
import { masteryProgress, xpToNextLevel, MAX_LEVEL } from '../../engine/mastery';
import type { MasteryChange } from '../../stores/profileStore';

/** §3.9.5 — the category mastery bar fills with the XP just earned. */
export default function MasteryBar({ change }: { change: MasteryChange }) {
  const meta = CATEGORY_MAP[change.categoryId];
  const before = masteryProgress(change.before);
  const after = masteryProgress(change.after);
  const leveled = change.after.level > change.before.level;

  return (
    <div className="w-full">
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-display font-semibold">
          {meta.emoji} {meta.name} — Lv {change.after.level}
          {leveled && <span className="ml-1 text-[#7CFF4A]">LEVEL UP!</span>}
        </span>
        <span className="text-white/60">+{change.xp} XP</span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-white/15">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: meta.color }}
          initial={{ width: `${(leveled ? 0 : before) * 100}%` }}
          animate={{ width: `${after * 100}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
        />
      </div>
      {change.after.level < MAX_LEVEL && (
        <div className="mt-0.5 text-right text-xs text-white/50">
          {change.after.xp.toLocaleString()} / {xpToNextLevel(change.after.level).toLocaleString()}{' '}
          XP to Lv {change.after.level + 1}
        </div>
      )}
    </div>
  );
}
