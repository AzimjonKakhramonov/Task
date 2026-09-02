import { useEffect, useRef, useState } from "react";

// Fires once, the first time the element scrolls into view — never re-hides on scroll-away,
// since flip-flopping content in and out feels janky rather than polished.
export const useScrollReveal = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      // threshold 0 (any pixel visible) rather than a ratio — a ratio like 0.15 needs that
      // fraction of the *element's own* height inside the (rootMargin-shrunk) viewport, which
      // a tall section (a full page of cards) can fail to ever satisfy even when scrolled past.
      // rootMargin alone controls how far into the viewport it must be before revealing.
      { threshold: 0, rootMargin: "0px 0px -80px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
};
