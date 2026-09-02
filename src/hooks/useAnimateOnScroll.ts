import { useEffect, useRef, useState } from "react";

const STORAGE_PREFIX = "animatedOnce:";

const hasPlayed = (key: string): boolean => {
  try {
    return sessionStorage.getItem(STORAGE_PREFIX + key) === "1";
  } catch {
    return false;
  }
};

const markPlayed = (key: string) => {
  try {
    sessionStorage.setItem(STORAGE_PREFIX + key, "1");
  } catch {
    // ignore — private browsing / storage disabled
  }
};

// Reveals a section's final values (bar widths, counted-up numbers) the first time it
// scrolls into view, then remembers it for the rest of this browser tab (sessionStorage) —
// so navigating back to the same page later in the same session shows the final values
// immediately instead of replaying the animation every time.
export const useAnimateOnScroll = <T extends HTMLElement>(key: string) => {
  const [alreadyPlayed] = useState(() => hasPlayed(key));
  const [visible, setVisible] = useState(alreadyPlayed);
  const ref = useRef<T>(null);

  useEffect(() => {
    if (alreadyPlayed) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          markPlayed(key);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    ref,
    // Gates whether final values render at all (vs. the animation's starting state).
    visible,
    // True only for a genuinely fresh reveal this session — a replay shows the final
    // state immediately rather than running the count-up/growth again.
    animate: visible && !alreadyPlayed,
  };
};
