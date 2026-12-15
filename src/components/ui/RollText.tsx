import { AnimatePresence, motion } from 'motion/react';

/** Slot-machine text: when the value changes, the new one rolls in from above
    while the old one rolls out below — a downward wheel spin, no fade. */
export function RollText({ value, className }: { value: string; className?: string }) {
  return (
    <span className={`relative block overflow-hidden ${className ?? ''}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '-110%' }}
          animate={{ y: '0%' }}
          exit={{ y: '110%' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="block whitespace-nowrap"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
