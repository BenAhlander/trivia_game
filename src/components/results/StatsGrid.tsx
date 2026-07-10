import { motion } from 'framer-motion';
import type { RunSummary } from '../../stores/gameStore';

/** §3.9.3 — questions answered, accuracy, best streak, fastest answer. */
export default function StatsGrid({ summary }: { summary: RunSummary }) {
  const accuracy =
    summary.answered > 0 ? Math.round((summary.correct / summary.answered) * 100) : 0;
  const stats = [
    { label: 'Answered', value: `${summary.correct}/${summary.answered}` },
    { label: 'Accuracy', value: `${accuracy}%` },
    { label: 'Best streak', value: `🔥 ${summary.bestStreak}` },
    {
      label: 'Fastest',
      value: summary.fastestMs !== null ? `${(summary.fastestMs / 1000).toFixed(1)}s` : '—',
    },
  ];

  return (
    <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-4">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: i * 0.1, type: 'spring', stiffness: 350, damping: 22 }}
          className="rounded-[16px] border-2 border-white/15 bg-white/10 px-3 py-2 text-center"
        >
          <div className="font-display text-lg font-bold">{s.value}</div>
          <div className="text-xs text-white/60">{s.label}</div>
        </motion.div>
      ))}
    </div>
  );
}
