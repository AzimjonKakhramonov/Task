import { useEffect, useRef, useState } from "react";

const DURATION_MS = 1200;

// Settles into the target rather than ticking at a constant rate — reads as "arriving", not
// as a mechanical odometer.
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

// `enabled: false` skips the count-up entirely and shows the target right away — used for a
// replay (e.g. navigating back to a page within the same session) where the animation has
// already played once and shouldn't run again.
export const useCountUp = (target: number, enabled: boolean = true) => {
  const [value, setValue] = useState(enabled ? 0 : target);
  const fromRef = useRef(enabled ? 0 : target);

  useEffect(() => {
    if (!enabled) {
      setValue(target);
      fromRef.current = target;
      return;
    }

    const from = fromRef.current;
    if (from === target) return;

    const start = performance.now();
    let frame: number;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / DURATION_MS, 1);
      const eased = easeOutCubic(progress);
      setValue(Math.round(from + (target - from) * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled]);

  return value;
};
