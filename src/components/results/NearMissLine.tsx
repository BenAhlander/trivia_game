import { motion } from 'framer-motion';
import type { NearMiss } from '../../engine/ranks';

/** §3.9.4 — always exactly one line: PB / near-miss / next rank (P3, P9). */
export default function NearMissLine({ nearMiss }: { nearMiss: NearMiss }) {
  return (
    <motion.div
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 320, damping: 16 }}
      className={`rounded-[16px] px-5 py-2.5 text-center font-display font-bold ${
        nearMiss.type === 'pb'
          ? 'bg-[#FFD60A] text-xl text-[#1A0B3D]'
          : 'bg-white/10 text-lg text-white'
      }`}
      role="status"
    >
      {nearMiss.type === 'pb' && <span aria-hidden="true">🏆 </span>}
      {nearMiss.text}
    </motion.div>
  );
}
