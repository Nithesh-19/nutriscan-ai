import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export default function AnimatedNumber({ value = 0, decimals = 0, suffix = '', duration = 550 }) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const target = Number.isFinite(Number(value)) ? Number(value) : 0;
    if (shouldReduceMotion) {
      setDisplay(target);
      prevRef.current = target;
      return;
    }

    const startVal = prevRef.current;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (target - startVal) * eased;
      setDisplay(current);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, shouldReduceMotion]);

  const formatted = Number(display || 0).toFixed(decimals);
  return (
    <span className="num">
      {formatted}
      {suffix}
    </span>
  );
}
