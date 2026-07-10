import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface ScoreOdometerProps {
  value: number;
  className?: string;
}

/** §4.3 — score changes always roll like an odometer, never a plain swap. */
export default function ScoreOdometer({ value, className = '' }: ScoreOdometerProps) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 90, damping: 22 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    mv.set(value);
  }, [value, mv]);

  useEffect(() => spring.on('change', (v) => setDisplay(Math.round(v))), [spring]);

  return (
    <motion.div
      key={value}
      initial={{ scale: 1 }}
      animate={{ scale: [1.12, 1] }}
      transition={{ duration: 0.25 }}
      className={`font-display font-bold tabular-nums ${className}`}
      aria-live="polite"
      aria-label={`Score ${value.toLocaleString()}`}
    >
      {display.toLocaleString()}
    </motion.div>
  );
}
