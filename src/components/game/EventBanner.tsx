import { AnimatePresence, motion } from 'framer-motion';
import type { AnswerFeedback } from '../../stores/gameStore';

interface EventBannerProps {
  feedback: AnswerFeedback | null;
  frenzyActive: boolean;
}

/**
 * §4.3 — the floating juice layer: +N score particles, +time drops,
 * streak-milestone bursts, streak-lost notice, FRENZY banner.
 */
export default function EventBanner({ feedback, frenzyActive }: EventBannerProps) {
  return (
    <>
      <AnimatePresence>
        {frenzyActive && (
          <motion.div
            key="frenzy"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className="frenzy-bg animate-frenzy-bg pointer-events-none absolute left-1/2 top-2 z-20 -translate-x-1/2 rounded-full px-4 py-1 font-display text-sm font-bold text-[#1A0B3D] shadow-lg"
          >
            ⚡ FRENZY — 2× POINTS!
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedback?.correct && feedback.pointsEarned > 0 && (
          <motion.div
            key={`pts-${feedback.pointsEarned}-${feedback.streak}`}
            initial={{ y: 0, opacity: 1, scale: 1 }}
            animate={{ y: -70, opacity: 0, scale: 1.25 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="pointer-events-none absolute left-1/2 top-1/3 z-20 -translate-x-1/2 font-display text-3xl font-bold text-[#7CFF4A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
            aria-hidden="true"
          >
            +{feedback.pointsEarned.toLocaleString()}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedback && feedback.timeAddedSec > 0 && (
          <motion.div
            key={`time-${feedback.streak}`}
            initial={{ y: 0, opacity: 1 }}
            animate={{ y: -40, opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="pointer-events-none absolute left-6 top-10 z-20 font-display text-xl font-bold text-[#00E5FF]"
            aria-hidden="true"
          >
            +{feedback.timeAddedSec}s
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedback?.milestone === 10 && (
          <motion.div
            key="inferno"
            initial={{ scale: 0.4, opacity: 0, rotate: -4 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 15 }}
            className="pointer-events-none absolute left-1/2 top-1/4 z-20 -translate-x-1/2 rounded-[16px] border-4 border-[#FFD60A] bg-[#FF4757]/90 px-6 py-2 font-display text-3xl font-bold shadow-xl"
          >
            ⚡ INFERNO!
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedback?.streakBroke && feedback.lostStreak >= 6 && (
          <motion.div
            key="lost"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute left-1/2 top-1/4 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-4 py-1.5 font-display text-sm font-semibold text-white/85"
          >
            💔 Streak lost! Best this run: {feedback.lostStreak}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
