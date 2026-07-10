import { motion } from 'framer-motion';
import { RANK_EMOJI, RANK_LABELS, type RankResult } from '../../engine/ranks';

const RANK_COLORS: Record<RankResult, string> = {
  none: '#9CA3AF',
  bronze: '#CD7F32',
  silver: '#C0C0C0',
  gold: '#FFD60A',
  diamond: '#00E5FF',
  legend: '#FF2E93',
};

/** §3.9.2 — the medal stamps in with a scale-punch. */
export default function RankMedal({ rank }: { rank: RankResult }) {
  return (
    <motion.div
      initial={{ scale: 2.2, opacity: 0, rotate: -8 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 14 }}
      className="flex flex-col items-center gap-1"
    >
      <span className="text-6xl" aria-hidden="true">
        {RANK_EMOJI[rank]}
      </span>
      <span
        className="rounded-full border-2 px-4 py-1 font-display text-lg font-bold"
        style={{ borderColor: RANK_COLORS[rank], color: RANK_COLORS[rank] }}
      >
        {RANK_LABELS[rank]}
      </span>
    </motion.div>
  );
}
