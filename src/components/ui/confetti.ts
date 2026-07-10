import confetti from 'canvas-confetti';

/** §3.9/§4.3 — the over-the-top new-personal-best celebration. */
export function celebrationBurst(reducedMotion: boolean): void {
  if (reducedMotion) return;
  const colors = ['#FF2E93', '#00E5FF', '#7CFF4A', '#FF9F1C', '#B14CFF', '#FFD60A'];
  confetti({ particleCount: 120, spread: 75, origin: { y: 0.6 }, colors });
  setTimeout(
    () => confetti({ particleCount: 60, angle: 60, spread: 60, origin: { x: 0 }, colors }),
    250
  );
  setTimeout(
    () => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1 }, colors }),
    450
  );
}
