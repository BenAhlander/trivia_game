import { AnimatePresence, motion } from 'framer-motion';
import type { PoolMeta } from '../../data/categories';
import JuicyButton from '../ui/JuicyButton';

export const DURATIONS = [60, 90, 120] as const;
export type Duration = (typeof DURATIONS)[number];

interface DurationSheetProps {
  category: PoolMeta | null;
  onPick: (duration: Duration) => void;
  onClose: () => void;
}

/** §4.2 — bottom sheet: pick 60 / 90 / 120 seconds (default 60). */
export default function DurationSheet({ category, onPick, onClose }: DurationSheetProps) {
  return (
    <AnimatePresence>
      {category && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 bg-black/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 34 }}
            className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md rounded-t-[28px] border-4 border-b-0 border-white/20 bg-[#241052] p-6 pb-8"
            role="dialog"
            aria-label={`Choose duration for ${category.name}`}
            style={{ '--cat-color': category.color } as React.CSSProperties}
          >
            <div className="mb-4 text-center font-display text-xl font-bold">
              {category.emoji} {category.name}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {DURATIONS.map((d) => (
                <JuicyButton
                  key={d}
                  variant={d === 60 ? 'primary' : 'secondary'}
                  onClick={() => onPick(d)}
                  className="!px-2"
                  autoFocus={d === 60}
                >
                  {d}s
                </JuicyButton>
              ))}
            </div>
            <button
              onClick={onClose}
              className="mt-4 w-full py-2 text-center text-sm text-white/60"
            >
              Cancel
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
