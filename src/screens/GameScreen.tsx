import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { poolMeta } from '../data/categories';
import { streakStage } from '../engine/streak';
import Countdown from '../components/game/Countdown';
import TimerBar from '../components/game/TimerBar';
import ScoreOdometer from '../components/game/ScoreOdometer';
import StreakChip from '../components/game/StreakChip';
import ComboMeter from '../components/game/ComboMeter';
import QuestionCard from '../components/game/QuestionCard';
import AnswerButton from '../components/game/AnswerButton';
import EventBanner from '../components/game/EventBanner';
import JuicyButton from '../components/ui/JuicyButton';
import { useKeyboardAnswers } from '../hooks/useKeyboardAnswers';

function GameHud() {
  const current = useGameStore((s) => s.current);
  const feedback = useGameStore((s) => s.feedback);
  const locked = useGameStore((s) => s.locked);
  const score = useGameStore((s) => s.score);
  const streak = useGameStore((s) => s.streak.current);
  const multiplier = useGameStore((s) => s.multiplier);
  const phase = useGameStore((s) => s.phase);
  const answer = useGameStore((s) => s.answer);

  // Frenzy is wall-clock based; poll so the banner clears on time.
  const [frenzyActive, setFrenzyActive] = useState(false);
  useEffect(() => {
    const iv = setInterval(() => {
      const s = useGameStore.getState();
      setFrenzyActive(s.phase === 'running' && Date.now() < s.frenzyUntil);
    }, 300);
    return () => clearInterval(iv);
  }, []);

  const onAnswer = useCallback(
    (i: number) => {
      answer(i);
    },
    [answer]
  );
  useKeyboardAnswers(onAnswer, phase === 'running' && !locked);

  const stage = streakStage(streak);

  return (
    <div className="relative flex flex-1 flex-col">
      {frenzyActive && (
        <div
          className="frenzy-bg animate-frenzy-bg pointer-events-none fixed inset-0 z-0 opacity-20"
          aria-hidden="true"
        />
      )}
      {stage >= 2 && (
        <div
          className="pointer-events-none fixed inset-0 z-10"
          style={{ boxShadow: 'inset 0 0 90px rgba(255,159,28,0.45)' }}
          aria-hidden="true"
        />
      )}

      <motion.div
        animate={
          feedback
            ? feedback.correct
              ? { rotate: [0, 1.5, 0] }
              : { x: [0, -8, 8, -8, 8, 0] }
            : { x: 0, rotate: 0 }
        }
        transition={{ duration: 0.35 }}
        className={`relative z-10 flex flex-1 flex-col gap-4 transition-[filter] duration-200 ${
          feedback?.streakBroke ? 'saturate-[0.35]' : ''
        }`}
      >
        {/* Header: timer · streak · multiplier (§4.2) */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <TimerBar />
          <div className="flex items-center gap-2">
            <StreakChip streak={streak} />
            <ComboMeter streak={streak} multiplier={multiplier} />
            <button
              onClick={() => useGameStore.getState().pause()}
              aria-label="Pause"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sm"
            >
              ⏸
            </button>
          </div>
        </div>

        <ScoreOdometer value={score} className="text-center text-5xl" />

        <div className="relative flex flex-1 flex-col justify-center gap-4 pb-4">
          <EventBanner feedback={feedback} frenzyActive={frenzyActive} />
          {current && (
            <>
              <QuestionCard active={current} />
              <div className="grid grid-cols-2 gap-3" role="group" aria-label="Answers">
                {current.options.map((option, i) => (
                  <AnswerButton
                    key={`${current.question.id}-${i}`}
                    label={option}
                    index={i}
                    feedback={feedback}
                    locked={locked}
                    onAnswer={onAnswer}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function PauseOverlay() {
  const [resuming, setResuming] = useState(false);
  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-black/75">
      {resuming ? (
        <Countdown compact stepMs={500} onDone={() => useGameStore.getState().resume()} />
      ) : (
        <>
          <div className="font-display text-4xl font-bold">⏸ Paused</div>
          <JuicyButton className="mt-8" onClick={() => setResuming(true)} autoFocus>
            ▶ Resume
          </JuicyButton>
          <button
            className="mt-4 text-sm text-white/60 underline"
            onClick={() => useGameStore.getState().quit()}
          >
            Quit run
          </button>
        </>
      )}
    </div>
  );
}

export default function GameScreen() {
  const phase = useGameStore((s) => s.phase);
  const config = useGameStore((s) => s.config);
  const navigate = useNavigate();

  useEffect(() => {
    if (phase === 'idle') navigate('/', { replace: true });
    if (phase === 'finished') navigate('/results', { replace: true });
  }, [phase, navigate]);

  // §5.4 — tab hidden → freeze the clock; resume runs a quick 3-2-1.
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) useGameStore.getState().pause();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Run ends the moment the deadline passes.
  useEffect(() => {
    if (phase !== 'running') return;
    const iv = setInterval(() => {
      const s = useGameStore.getState();
      if (s.phase === 'running' && Date.now() >= s.endsAt) s.endRun();
    }, 100);
    return () => clearInterval(iv);
  }, [phase]);

  if (!config) return null;
  const meta = poolMeta(config.categoryId);

  return (
    <div
      style={{ '--cat-color': meta.color } as React.CSSProperties}
      className="mx-auto flex min-h-screen w-full max-w-md flex-col px-4 py-3"
    >
      {(phase === 'loading' || phase === 'idle' || phase === 'finished') && (
        <div className="m-auto animate-pulse font-display text-2xl font-bold">
          {meta.emoji} Get ready…
        </div>
      )}
      {phase === 'countdown' && (
        <Countdown onDone={() => useGameStore.getState().startRun()} />
      )}
      {(phase === 'running' || phase === 'paused') && <GameHud />}
      {phase === 'paused' && <PauseOverlay />}
    </div>
  );
}
