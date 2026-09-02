import type { ReactNode } from "react";
import { useScrollReveal } from "../../hooks/useScrollReveal";

interface RevealProps {
  children: ReactNode;
  className?: string;
}

// Wraps a section so it fades/slides in the first time it scrolls into view,
// instead of just appearing instantly with the rest of the page.
const Reveal = ({ children, className = "" }: RevealProps) => {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export default Reveal;
