import { motion, type HTMLMotionProps } from 'framer-motion';

type Variant = 'primary' | 'secondary' | 'ghost';

interface JuicyButtonProps extends HTMLMotionProps<'button'> {
  variant?: Variant;
  pulse?: boolean;
}

const styles: Record<Variant, string> = {
  primary:
    'bg-cat text-[#1A0B3D] shadow-[0_6px_0_rgba(0,0,0,0.35)] border-2 border-white/20',
  secondary:
    'bg-white/10 text-white border-2 border-white/25 shadow-[0_5px_0_rgba(0,0,0,0.3)]',
  ghost: 'bg-transparent text-white/80 border-2 border-transparent',
};

/**
 * §4.1/§4.3 — every button: fat radius, 3D pressed state (press: scale 0.95 +
 * shadow squash, release: overshoot bounce).
 */
export default function JuicyButton({
  variant = 'primary',
  pulse = false,
  className = '',
  children,
  ...rest
}: JuicyButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95, y: 3 }}
      transition={{ type: 'spring', stiffness: 500, damping: 18 }}
      className={`min-h-[44px] rounded-[20px] px-6 py-3 font-display text-lg font-semibold ${styles[variant]} ${pulse ? 'animate-pulse-soft' : ''} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
