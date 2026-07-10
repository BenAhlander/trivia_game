import { motion } from 'framer-motion';
import { todayKey } from '../../engine/rng';
import { useProfileStore } from '../../stores/profileStore';

/** §4.2/P12 — the Daily Mix hero card. */
export default function DailyMixCard({ onPlay }: { onPlay: () => void }) {
  const dailyStreak = useProfileStore((s) => s.daily.streak);
  const bestToday = useProfileStore((s) => s.bests[`daily:${todayKey()}`]);
  const played = bestToday !== undefined;

  return (
    <motion.button
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.97, y: 3 }}
      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
      onClick={onPlay}
      className="w-full rounded-[24px] border-4 border-white/25 bg-gradient-to-r from-[#FF2E93]/40 via-[#B14CFF]/40 to-[#00E5FF]/40 p-5 text-left shadow-[0_8px_0_rgba(0,0,0,0.3)]"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-display text-xl font-bold">🌀 Today's Mix</div>
          <div className="mt-1 text-sm text-white/75">
            {played
              ? `Official today: ${bestToday.toLocaleString()} — play again for practice`
              : 'One official attempt — same questions for everyone today'}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          {dailyStreak > 0 && (
            <span className="rounded-full bg-[#FF9F1C]/25 px-2.5 py-0.5 font-display text-sm font-bold text-[#FF9F1C]">
              🔥 Day {dailyStreak}
            </span>
          )}
          <span className="rounded-full bg-white/90 px-3 py-1 font-display text-sm font-bold text-[#1A0B3D]">
            {played ? 'PRACTICE' : 'PLAY'}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
