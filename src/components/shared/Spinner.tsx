import { useTranslation } from "react-i18next";

interface SpinnerProps {
  size?: "sm" | "md";
  className?: string;
}

const SIZE_CLASS: Record<"sm" | "md", string> = {
  sm: "h-6 w-6",
  md: "h-8 w-8",
};

// Loading indicator used wherever a query is in flight — a rounded-cap arc (not a hard
// four-way border split) over a faint full track reads as noticeably smoother/more modern.
// Colors follow --color-primary/-light so it stays on-brand and adapts under the
// high-contrast/colorblind accessibility modes.
const Spinner = ({ size = "md", className = "" }: SpinnerProps) => {
  const { t } = useTranslation();

  return (
    <svg
      role="status"
      aria-label={t("common.loading")}
      viewBox="0 0 24 24"
      fill="none"
      className={`${SIZE_CLASS[size]} animate-spin ${className}`.trim()}
    >
      <circle cx="12" cy="12" r="10" strokeWidth="3" className="stroke-primary-light/25" />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-primary"
      />
    </svg>
  );
};

export default Spinner;
