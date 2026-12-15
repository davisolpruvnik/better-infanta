import { animate } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/** Animated number: springs from the previous value to the new one. */
export function AnimateNumber({
  value,
  suffix = '',
  className,
}: {
  value: number | null;
  suffix?: string;
  className?: string;
}) {
  const [display, setDisplay] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    if (value === null) return;
    const from = latest.current;
    const controls = animate(from, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1], // expo-out: fast settle, no overshoot
      onUpdate: v => {
        latest.current = v;
        setDisplay(v);
      },
    });
    return () => controls.stop();
  }, [value]);

  if (value === null) return <span className={className}>—</span>;
  return (
    <span className={className}>
      {Math.round(display)}
      {suffix}
    </span>
  );
}
