import { useCountUp } from "../../hooks/useCountUp";

interface AnimatedNumberProps {
  value: number;
  // false shows the value immediately with no count-up — for a replay within the same
  // session, where the animation has already played once.
  animate?: boolean;
}

// Its own component (not just the hook inline) because these render inside a .map() —
// hooks can't be called per-iteration in the parent, but a mounted child instance is fine.
const AnimatedNumber = ({ value, animate = true }: AnimatedNumberProps) => {
  const animated = useCountUp(value, animate);
  return <>{animated}</>;
};

export default AnimatedNumber;
