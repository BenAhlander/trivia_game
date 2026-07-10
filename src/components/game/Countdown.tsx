import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCountdown } from '../../hooks/useCountdown';
import { sound } from '../../audio/soundEngine';

interface CountdownProps {
  onDone: () => void;
  stepMs?: number;
  compact?: boolean;
}

/** §4.2 — 3 → 2 → 1 → GO! with scale-punch numbers and rising ticks. */
export default function Countdown({ onDone, stepMs = 700, compact = false }: CountdownProps) {
  const value = useCountdown(3, stepMs, onDone);

  useEffect(() => {
    if (value > 0) sound.tick();
    else if (value === 0) sound.go();
  }, [value]);

  const label = value > 0 ? String(value) : 'GO!';

  return (
    <div
      className={
        compact
          ? 'flex items-center justify-center'
          : 'flex min-h-screen items-center justify-center'
      }
      role="status"
      aria-label={value > 0 ? `Starting in ${value}` : 'Go!'}
    >
      <AnimatePresence mode="popLayout">
        <motion.div
          key={label}
          initial={{ scale: 2.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.5, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 16 }}
          className={`font-display font-bold ${compact ? 'text-6xl' : 'text-9xl'} ${
            value === 0 ? 'text-[#7CFF4A]' : 'text-white'
          }`}
        >
          {label}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
