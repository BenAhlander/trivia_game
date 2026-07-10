import { motion } from 'framer-motion';
import type { ActiveQuestion } from '../../stores/gameStore';

/**
 * §3.5 — the card springs in (slide up + overshoot, ~200ms).
 * §3.7 — Golden Questions turn gold with a shimmer sweep.
 */
export default function QuestionCard({ active }: { active: ActiveQuestion }) {
  const { question, golden, timeBonus } = active;

  return (
    <motion.div
      key={question.id}
      initial={{ y: 44, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 22, mass: 0.8 }}
      className={`relative overflow-hidden rounded-[24px] border-4 p-5 shadow-[0_8px_0_rgba(0,0,0,0.3)] sm:p-6 ${
        golden
          ? 'border-[#FFD60A] bg-gradient-to-br from-[#5c4a00] to-[#3d2f00]'
          : 'border-cat bg-white/10'
      }`}
    >
      {golden && (
        <div
          className="golden-shimmer animate-shimmer pointer-events-none absolute inset-0"
          aria-hidden="true"
        />
      )}
      <div className="mb-1 flex gap-2">
        {golden && (
          <span className="rounded-full bg-[#FFD60A] px-2 py-0.5 font-display text-xs font-bold text-[#1A0B3D]">
            ⭐ GOLDEN ×3
          </span>
        )}
        {timeBonus && (
          <span className="rounded-full bg-[#00E5FF] px-2 py-0.5 font-display text-xs font-bold text-[#1A0B3D]">
            ⏰ +3s
          </span>
        )}
      </div>
      <p className="font-display text-xl font-semibold leading-snug sm:text-2xl">
        {question.text}
      </p>
    </motion.div>
  );
}
