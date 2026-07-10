import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { poolMeta } from '../data/categories';
import ResultsCeremony from '../components/results/ResultsCeremony';
import JuicyButton from '../components/ui/JuicyButton';

export default function ResultsScreen() {
  const summary = useGameStore((s) => s.summary);
  const navigate = useNavigate();

  useEffect(() => {
    if (!summary) navigate('/', { replace: true });
  }, [summary, navigate]);

  if (!summary) return null;
  const meta = poolMeta(summary.config.categoryId);

  const playAgain = () => {
    // prepareRun flips phase to 'loading' synchronously, so /play shows the
    // countdown immediately — §3.2: Play Again to next question < 1s.
    void useGameStore.getState().playAgain();
    navigate('/play');
  };

  return (
    <div
      style={{ '--cat-color': meta.color } as React.CSSProperties}
      className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center gap-5 px-4 py-8"
    >
      <div className="text-center">
        <div className="font-display text-lg font-semibold text-white/70">
          {meta.emoji} {meta.name} · {summary.config.durationSec}s
          {summary.config.mode === 'daily' &&
            (summary.record.practice ? ' · Daily (practice)' : ' · Daily Mix')}
        </div>
      </div>

      <ResultsCeremony summary={summary} />

      <motion.div
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 2.8 }}
        className="mt-auto flex w-full flex-col items-center gap-3 pb-4"
      >
        <JuicyButton
          onClick={playAgain}
          pulse
          autoFocus
          className="w-full !py-4 !text-2xl"
        >
          ▶ PLAY AGAIN
        </JuicyButton>
        <div className="flex gap-3">
          <JuicyButton variant="secondary" onClick={() => navigate('/')}>
            Change Category
          </JuicyButton>
          <JuicyButton
            variant="secondary"
            onClick={() => {
              useGameStore.getState().quit();
              navigate('/');
            }}
          >
            🏠 Home
          </JuicyButton>
        </div>
      </motion.div>
    </div>
  );
}
