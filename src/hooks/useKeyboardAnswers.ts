import { useEffect } from 'react';

/** §4.5 — full keyboard play: keys 1–4 answer the current question. */
export function useKeyboardAnswers(onAnswer: (index: number) => void, active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const index = ['1', '2', '3', '4'].indexOf(e.key);
      if (index >= 0) onAnswer(index);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onAnswer, active]);
}
