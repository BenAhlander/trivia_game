import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore, type Toast } from '../../stores/gameStore';

function ToastItem({ toast }: { toast: Toast }) {
  const dismissToast = useGameStore((s) => s.dismissToast);

  useEffect(() => {
    const t = setTimeout(() => dismissToast(toast.id), 2500);
    return () => clearTimeout(t);
  }, [toast.id, dismissToast]);

  return (
    <motion.div
      layout
      initial={{ y: -40, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: -20, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      className="pointer-events-none flex items-center gap-2 rounded-[16px] border-2 border-white/25 bg-[#2A1160]/95 px-4 py-2 shadow-lg"
    >
      <span className="text-xl" aria-hidden="true">
        {toast.emoji}
      </span>
      <span className="font-display text-sm font-semibold">{toast.text}</span>
    </motion.div>
  );
}

/** §3.10 — mid-run badge unlock toasts (small, top of screen). */
export default function ToastLayer() {
  const toasts = useGameStore((s) => s.toasts);
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  );
}
