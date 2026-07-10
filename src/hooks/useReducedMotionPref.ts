import { useEffect, useState } from 'react';
import { useProfileStore } from '../stores/profileStore';

/**
 * §4.3 — effects respect BOTH the OS `prefers-reduced-motion` setting and the
 * in-app "Reduce motion" toggle.
 */
export function useReducedMotionPref(): boolean {
  const setting = useProfileStore((s) => s.settings.reducedMotion);
  const [system, setSystem] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setSystem(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return setting || system;
}
