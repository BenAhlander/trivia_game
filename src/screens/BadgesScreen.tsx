import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BADGES } from '../engine/badges';
import { useProfileStore } from '../stores/profileStore';
import JuicyButton from '../components/ui/JuicyButton';

export default function BadgesScreen() {
  const navigate = useNavigate();
  const owned = useProfileStore((s) => s.badges);
  const lifetime = useProfileStore((s) => s.lifetime);

  const accuracy =
    lifetime.answered > 0 ? Math.round((lifetime.correct / lifetime.answered) * 100) : 0;
  const stats = [
    { label: 'Runs', value: lifetime.runs.toLocaleString() },
    { label: 'Answered', value: lifetime.answered.toLocaleString() },
    { label: 'Accuracy', value: `${accuracy}%` },
    { label: 'Best streak', value: `🔥 ${lifetime.bestStreak}` },
  ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-5 px-4 py-6">
      <header className="flex items-center gap-3">
        <JuicyButton variant="ghost" onClick={() => navigate('/')} aria-label="Back to home">
          ←
        </JuicyButton>
        <h1 className="font-display text-2xl font-bold">🏅 Badges & Stats</h1>
      </header>

      <section aria-label="Lifetime stats" className="grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[16px] border-2 border-white/15 bg-white/10 px-2 py-2 text-center"
          >
            <div className="font-display text-base font-bold">{s.value}</div>
            <div className="text-[11px] text-white/60">{s.label}</div>
          </div>
        ))}
      </section>

      <section aria-label="Badges" className="grid grid-cols-2 gap-3">
        {BADGES.map((badge, i) => {
          const unlocked = owned.includes(badge.id);
          return (
            <motion.div
              key={badge.id}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              className={`rounded-[20px] border-2 px-3 py-3 ${
                unlocked
                  ? 'border-[#FFD60A]/70 bg-[#FFD60A]/10'
                  : 'border-white/10 bg-white/5 opacity-60'
              }`}
            >
              <div className={`text-2xl ${unlocked ? '' : 'grayscale'}`} aria-hidden="true">
                {unlocked ? badge.emoji : '🔒'}
              </div>
              <div className="mt-1 font-display text-sm font-bold">{badge.name}</div>
              <div className="text-xs text-white/60">{badge.description}</div>
              <span className="sr-only">{unlocked ? 'Unlocked' : 'Locked'}</span>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
}
