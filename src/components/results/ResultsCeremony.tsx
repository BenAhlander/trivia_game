import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { RunSummary } from '../../stores/gameStore';
import { BADGE_MAP } from '../../engine/badges';
import { sound } from '../../audio/soundEngine';
import { useReducedMotionPref } from '../../hooks/useReducedMotionPref';
import { celebrationBurst } from '../ui/confetti';
import RankMedal from './RankMedal';
import StatsGrid from './StatsGrid';
import NearMissLine from './NearMissLine';
import MasteryBar from './MasteryBar';

/** §3.9 — the 1s odometer roll-up with coin-count clicks. */
function RollUpScore({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1000;
    let raf = 0;
    let lastClick = 0;
    const loop = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(eased * value));
      if (value > 0 && p < 1 && t - lastClick > 80) {
        sound.coin();
        lastClick = t;
      }
      if (p < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <div
      className="font-display text-6xl font-bold tabular-nums"
      aria-label={`Final score ${value.toLocaleString()}`}
    >
      {display.toLocaleString()}
    </div>
  );
}

const STEP_TIMES = [1000, 1400, 2000, 2400];

/**
 * §3.9 — the ceremony: score roll-up → medal stamp → stats → near-miss line
 * (confetti on a new best) → mastery bar → badges. ~3s of celebration.
 */
export default function ResultsCeremony({ summary }: { summary: RunSummary }) {
  const [step, setStep] = useState(0);
  const reducedMotion = useReducedMotionPref();
  const celebrated = useRef(false);
  const { record } = summary;

  useEffect(() => {
    const timers = STEP_TIMES.map((t, i) => setTimeout(() => setStep(i + 1), t));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (step === 1) sound.tada();
    if (step === 3 && record.isPB && !celebrated.current) {
      celebrated.current = true;
      celebrationBurst(reducedMotion);
    }
  }, [step, record.isPB, reducedMotion]);

  const newBadges = record.newBadges.map((id) => BADGE_MAP[id]).filter(Boolean);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <RollUpScore value={summary.score} />

      {step >= 1 && <RankMedal rank={summary.rank} />}

      {step >= 2 && <StatsGrid summary={summary} />}

      {step >= 3 && <NearMissLine nearMiss={record.nearMiss} />}

      {step >= 4 && (
        <div className="flex w-full flex-col gap-3">
          {record.masteryChanges.length === 1 ? (
            <MasteryBar change={record.masteryChanges[0]} />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-sm text-white/70"
            >
              ✨ +{record.xpGained.toLocaleString()} XP split across all categories
            </motion.div>
          )}
          {newBadges.length > 0 && (
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              className="flex flex-wrap justify-center gap-2"
            >
              {newBadges.map((b) => (
                <span
                  key={b.id}
                  className="rounded-full border-2 border-[#FFD60A] bg-[#FFD60A]/15 px-3 py-1 font-display text-sm font-bold text-[#FFD60A]"
                >
                  {b.emoji} {b.name}
                </span>
              ))}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
