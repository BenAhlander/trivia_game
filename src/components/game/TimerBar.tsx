import { useEffect, useRef, useState } from 'react';
import { remainingMs, useGameStore } from '../../stores/gameStore';
import { sound } from '../../audio/soundEngine';

function barColor(fraction: number): string {
  if (fraction > 0.5) return '#7CFF4A';
  if (fraction > 0.25) return '#FFD60A';
  return '#FF4757';
}

/**
 * §5.4 — display is derived each frame from the store's `endsAt` deadline
 * (requestAnimationFrame, never setInterval drift). §4.2 — drains
 * green → yellow → red and pulses with a heartbeat under 10s.
 */
export default function TimerBar() {
  const durationSec = useGameStore((s) => s.config?.durationSec ?? 60);
  const [ms, setMs] = useState(durationSec * 1000);
  const lastSecondRef = useRef<number>(-1);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const s = useGameStore.getState();
      const remaining = remainingMs(s);
      setMs(remaining);

      const sec = Math.ceil(remaining / 1000);
      if (sec !== lastSecondRef.current) {
        lastSecondRef.current = sec;
        if (s.phase === 'running') {
          if (sec <= 10 && sec > 0) sound.heartbeat();
          // §4.5 — timer readable by screen readers every 10s.
          if (sec % 10 === 0 || sec <= 5) setAnnounce(`${sec} seconds left`);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const fraction = Math.min(1, ms / (durationSec * 1000));
  const urgent = ms <= 10_000;
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mm = Math.floor(totalSec / 60);
  const ss = String(totalSec % 60).padStart(2, '0');

  return (
    <div className={`flex items-center gap-2 ${urgent ? 'animate-heartbeat' : ''}`}>
      <span
        className={`whitespace-nowrap font-display text-lg font-bold tabular-nums ${
          urgent ? 'text-[#FF4757]' : 'text-white'
        }`}
      >
        ⏱ {mm}:{ss}
      </span>
      <div
        className="h-3 w-24 overflow-hidden rounded-full bg-white/15 sm:w-36"
        role="progressbar"
        aria-label="Time remaining"
        aria-valuemin={0}
        aria-valuemax={durationSec}
        aria-valuenow={totalSec}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${fraction * 100}%`,
            backgroundColor: barColor(fraction),
            transition: 'background-color 300ms linear',
          }}
        />
      </div>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  );
}
