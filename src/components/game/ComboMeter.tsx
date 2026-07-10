import { motion } from 'framer-motion';
import type { Multiplier } from '../../engine/scoring';

/**
 * §3.6/P4 — the multiplier pill plus a fill bar toward the next tier:
 * a progress bar the player is always feeding.
 */
export default function ComboMeter({
  streak,
  multiplier,
}: {
  streak: number;
  multiplier: Multiplier;
}) {
  // Band boundaries: ×2 at 3, ×3 at 6, ×5 at 10.
  let progress = 1;
  if (streak < 3) progress = streak / 3;
  else if (streak < 6) progress = (streak - 3) / 3;
  else if (streak < 10) progress = (streak - 6) / 4;

  return (
    <div className="flex items-center gap-2" aria-label={`Multiplier ${multiplier}x`}>
      <motion.span
        key={multiplier}
        initial={{ scale: 1 }}
        animate={{ scale: [1.4, 1] }}
        transition={{ type: 'spring', stiffness: 500, damping: 14 }}
        className={`font-display text-lg font-bold ${
          multiplier >= 5
            ? 'text-[#FFD60A]'
            : multiplier >= 2
              ? 'text-cat'
              : 'text-white/60'
        }`}
      >
        ×{multiplier}
      </motion.span>
      <div className="h-2 w-12 overflow-hidden rounded-full bg-white/15">
        <motion.div
          className="h-full rounded-full bg-cat"
          animate={{ width: `${Math.min(1, progress) * 100}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        />
      </div>
    </div>
  );
}
