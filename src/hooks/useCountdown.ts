import { useEffect, useRef, useState } from 'react';

/**
 * Counts from `from` down to 0 (the "GO!" step), then calls onDone one step
 * later. Returns the current value; negative means finished.
 */
export function useCountdown(from: number, stepMs: number, onDone: () => void): number {
  const [value, setValue] = useState(from);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (value < 0) return;
    const t = setTimeout(() => {
      if (value === 0) doneRef.current();
      setValue((v) => v - 1);
    }, stepMs);
    return () => clearTimeout(t);
  }, [value, stepMs]);

  return value;
}
