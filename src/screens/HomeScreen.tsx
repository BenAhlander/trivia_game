import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ALL_MIXED, CATEGORIES, type PoolMeta } from '../data/categories';
import { dateSeed, randomSeed, todayKey } from '../engine/rng';
import { INITIAL_MASTERY } from '../engine/mastery';
import { useGameStore } from '../stores/gameStore';
import { useProfileStore } from '../stores/profileStore';
import CategoryTile from '../components/home/CategoryTile';
import DailyMixCard from '../components/home/DailyMixCard';
import DurationSheet, { type Duration } from '../components/home/DurationSheet';
import JuicyButton from '../components/ui/JuicyButton';

export default function HomeScreen() {
  const navigate = useNavigate();
  const [sheetFor, setSheetFor] = useState<PoolMeta | null>(null);
  const mastery = useProfileStore((s) => s.mastery);
  const bests = useProfileStore((s) => s.bests);
  const dailyStreak = useProfileStore((s) => s.daily.streak);

  const bestFor = (id: string) =>
    Math.max(bests[`${id}:60`] ?? 0, bests[`${id}:90`] ?? 0, bests[`${id}:120`] ?? 0);

  const startBlitz = (pool: PoolMeta, durationSec: Duration) => {
    setSheetFor(null);
    void useGameStore.getState().prepareRun({
      categoryId: pool.id,
      durationSec,
      mode: 'blitz',
      seed: randomSeed(),
    });
    navigate('/play');
  };

  const startDaily = () => {
    const dateKey = todayKey();
    void useGameStore.getState().prepareRun({
      categoryId: 'all',
      durationSec: 60,
      mode: 'daily',
      seed: dateSeed(dateKey),
      dateKey,
      practice: useProfileStore.getState().hasPlayedDailyToday(),
    });
    navigate('/play');
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 px-4 py-6">
      <header className="flex items-center justify-between">
        <motion.h1
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="animate-wobble font-display text-3xl font-bold"
        >
          ⚡ BLITZ TRIVIA
        </motion.h1>
        {dailyStreak > 0 && (
          <span
            className="rounded-full border-2 border-[#FF9F1C]/60 bg-[#FF9F1C]/15 px-3 py-1 font-display text-sm font-bold text-[#FF9F1C]"
            aria-label={`Daily play streak: ${dailyStreak} days`}
          >
            🔥 Day {dailyStreak}
          </span>
        )}
      </header>

      <DailyMixCard onPlay={startDaily} />

      <section aria-label="Categories" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CATEGORIES.map((cat) => (
          <CategoryTile
            key={cat.id}
            category={cat}
            mastery={mastery[cat.id] ?? INITIAL_MASTERY}
            best={bestFor(cat.id)}
            onPick={() => setSheetFor(cat)}
          />
        ))}
      </section>

      <motion.button
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.96, y: 3 }}
        onClick={() => setSheetFor(ALL_MIXED)}
        className="rounded-[24px] border-4 border-white/25 bg-gradient-to-r from-[#FF2E93]/30 via-[#7CFF4A]/25 to-[#00E5FF]/30 px-4 py-4 font-display text-lg font-bold shadow-[0_6px_0_rgba(0,0,0,0.3)]"
        aria-label={`All Mixed${bestFor('all') > 0 ? `, best score ${bestFor('all')}` : ''}`}
      >
        🌀 All Mixed
        <span className="ml-2 text-sm font-semibold text-white/60">
          {bestFor('all') > 0 ? `Best ${bestFor('all').toLocaleString()}` : 'every category'}
        </span>
      </motion.button>

      <footer className="mt-auto flex justify-center gap-3 pb-2">
        <JuicyButton variant="secondary" onClick={() => navigate('/badges')}>
          🏅 Badges
        </JuicyButton>
        <JuicyButton variant="secondary" onClick={() => navigate('/settings')}>
          ⚙️ Settings
        </JuicyButton>
      </footer>

      <DurationSheet
        category={sheetFor}
        onPick={(d) => sheetFor && startBlitz(sheetFor, d)}
        onClose={() => setSheetFor(null)}
      />
    </div>
  );
}
