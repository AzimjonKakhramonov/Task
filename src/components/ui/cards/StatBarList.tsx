import { useNavigate } from "react-router-dom";
import AnimatedNumber from "../../shared/AnimatedNumber";
import { useScrollReveal } from "../../../hooks/useScrollReveal";

interface StatBarItem {
  key: string;
  label: string;
  value: number;
  // when set, the row navigates to that dataset's passport page
  structId?: string;
}

interface StatBarListProps {
  title: string;
  items: StatBarItem[];
  variant: "primary" | "secondary" | "neutral";
  footer?: React.ReactNode;
}

const COLOR_CLASSES = {
  primary: { text: "text-primary", bar: "bg-primary" },
  secondary: { text: "text-secondary", bar: "bg-secondary" },
  neutral: { text: "text-primary-dark", bar: "bg-primary-dark" },
} as const;

const StatBarList = ({ title, items, variant, footer }: StatBarListProps) => {
  const navigate = useNavigate();
  const { text: textClass, bar: barClass } = COLOR_CLASSES[variant];
  const maxValue = Math.max(1, ...items.map((item) => item.value));
  // Same trigger as Reveal — plays every fresh visit to the page, not just once ever.
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();

  return (
    <div ref={ref} className="bg-white rounded-xl p-6 sm:p-8 h-full">
      <p className="text-xl sm:text-2xl font-semibold text-text-primary mb-6">{title}</p>

      <div className="flex flex-col">
        {items.map((item, idx) => (
          <div
            key={item.key}
            onClick={item.structId ? () => navigate(`/data/${item.structId}`) : undefined}
            className={`py-4 px-3 -mx-3 rounded-lg ${idx > 0 ? "border-t border-gray-100" : "pt-0"} ${
              item.structId ? "cursor-pointer hover:bg-primary/10 transition-colors" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <span className="text-black/80 line-clamp-2">{item.label}</span>
              <span className={`shrink-0 font-semibold ${textClass}`}>
                {/* Mounted fresh only once visible, so its count-up always starts from 0 —
                    matches isVisible resetting on every new mount of this component (no
                    "seen before" memory), unlike the session-persisted stats in SearchInput. */}
                {isVisible ? <AnimatedNumber value={item.value} /> : 0}
              </span>
            </div>
            <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${barClass} transition-all duration-700 ease-out`}
                style={{ width: isVisible ? `${(item.value / maxValue) * 100}%` : "0%", transitionDelay: `${idx * 60}ms` }}
              />
            </div>
          </div>
        ))}
      </div>

      {footer}
    </div>
  );
};

export default StatBarList;
