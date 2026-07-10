import { motion } from 'framer-motion';
import type { AnswerFeedback } from '../../stores/gameStore';

interface AnswerButtonProps {
  label: string;
  index: number;
  feedback: AnswerFeedback | null;
  locked: boolean;
  onAnswer: (index: number) => void;
}

/**
 * §3.5/§4.5 — instant color feedback, ✓/✗ icons (never color alone),
 * ≥64px touch targets, keyboard hint badges.
 */
export default function AnswerButton({
  label,
  index,
  feedback,
  locked,
  onAnswer,
}: AnswerButtonProps) {
  const isCorrectAnswer = feedback !== null && index === feedback.correctIndex;
  const isWrongPick =
    feedback !== null && !feedback.correct && index === feedback.selectedIndex;

  let stateClass = 'border-white/25 bg-white/10 hover:bg-white/15';
  if (isCorrectAnswer)
    stateClass = 'border-[#7CFF4A] bg-[#7CFF4A]/25 ' + (feedback && !feedback.correct ? 'animate-pulse-soft' : '');
  else if (isWrongPick) stateClass = 'border-[#FF4757] bg-[#FF4757]/30';
  else if (feedback) stateClass = 'border-white/10 bg-white/5 opacity-60';

  return (
    <motion.button
      whileTap={locked ? undefined : { scale: 0.95, y: 2 }}
      animate={
        isWrongPick
          ? { x: [0, -8, 8, -8, 8, 0] }
          : isCorrectAnswer && feedback?.correct
            ? { scale: [1, 1.05, 1] }
            : {}
      }
      transition={{ duration: 0.35 }}
      onClick={() => onAnswer(index)}
      disabled={locked}
      className={`relative min-h-[64px] rounded-[20px] border-4 px-3 py-3 text-left font-display text-base font-semibold shadow-[0_5px_0_rgba(0,0,0,0.3)] transition-colors sm:text-lg ${stateClass}`}
    >
      <span
        className="absolute right-2 top-1.5 hidden text-xs font-bold text-white/30 sm:block"
        aria-hidden="true"
      >
        {index + 1}
      </span>
      <span className="flex items-center gap-2">
        {isCorrectAnswer && <span aria-hidden="true">✓</span>}
        {isWrongPick && <span aria-hidden="true">✗</span>}
        {label}
      </span>
      {isCorrectAnswer && <span className="sr-only">Correct answer</span>}
      {isWrongPick && <span className="sr-only">Wrong answer</span>}
    </motion.button>
  );
}
