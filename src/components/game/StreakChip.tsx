import { motion } from 'framer-motion';
import { streakStage } from '../../engine/streak';

/** §3.8 — 3: 🔥 · 6: 🔥🔥 · 10: ⚡INFERNO. */
export default function StreakChip({ streak }: { streak: number }) {
  const stage = streakStage(streak);
  const flames = stage === 0 ? '🔥' : stage === 1 ? '🔥' : stage === 2 ? '🔥🔥' : '⚡';

  return (
    <motion.div
      key={streak}
      initial={{ scale: 1 }}
      animate={{ scale: streak > 0 ? [1.3, 1] : 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 15 }}
      className={`flex items-center gap-1 rounded-full border-2 px-3 py-1 font-display text-sm font-bold ${
        stage >= 3
          ? 'border-[#FFD60A] bg-[#FFD60A]/20 text-[#FFD60A]'
          : stage >= 1
            ? 'border-[#FF9F1C] bg-[#FF9F1C]/15 text-[#FF9F1C]'
            : 'border-white/15 bg-white/5 text-white/40'
      }`}
      aria-label={`Streak ${streak}`}
    >
      <span aria-hidden="true">{flames}</span>
      <span className="tabular-nums">{streak}</span>
    </motion.div>
  );
}
