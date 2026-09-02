import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Sphere } from "../../types/data";
import { useLocalizedText } from "../../utils";
import { useScrollReveal } from "../../hooks/useScrollReveal";

interface SphereStatsChartProps {
  data: Sphere[];
}

const CHART_HEIGHT = 240;
const BAR_WIDTH = 4;
const BAR_GAP = 2;
const GROUP_GAP = 26;
const GROUP_WIDTH = BAR_WIDTH * 2 + BAR_GAP;
const TICK_COUNT = 4;

const niceMax = (value: number): number => {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / magnitude) * magnitude;
};

const SphereStatsChart = ({ data }: SphereStatsChartProps) => {
  const { t } = useTranslation();
  const { getLocalizedText } = useLocalizedText();
  const [hovered, setHovered] = useState<{ index: number; x: number; y: number } | null>(null);
  // Bars grow from height 0 each time this scrolls into view (same trigger as Reveal — no
  // "only once ever" memory, so it plays again on every fresh visit to the page).
  const { ref, isVisible: grown } = useScrollReveal<HTMLDivElement>();

  const maxRaw = Math.max(1, ...data.flatMap((s) => [s.structCount ?? 0, s.structDownloadCount ?? 0]));
  const maxValue = niceMax(maxRaw);
  const chartWidth = GROUP_GAP + data.length * (GROUP_WIDTH + GROUP_GAP);

  const yTicks = Array.from({ length: TICK_COUNT + 1 }, (_, i) => Math.round((maxValue / TICK_COUNT) * i));

  const hoveredSphere = hovered ? data[hovered.index] : null;

  // Coordinates relative to the chart's own container (not the viewport) — the tooltip below
  // is positioned with `absolute` inside that same container, so it's immune to the classic
  // CSS trap where an ancestor's `transform` (e.g. Reveal's slide-in) hijacks `position: fixed`
  // and makes it track that ancestor's box instead of the real viewport/cursor.
  const trackMouse = (e: React.MouseEvent, index: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setHovered({ index, x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div ref={ref} className="relative bg-white rounded-xl p-6 sm:p-8 h-full">
      <p className="text-xl sm:text-2xl font-semibold text-text-primary mb-4">{t("statistics.ratingTitle")}</p>

      <div className="flex items-center gap-5 mb-4 text-sm text-black/70">
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
          {t("statistics.datasetsLegend")}
        </span>
        <span className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-secondary shrink-0" />
          {t("statistics.downloadsLegend")}
        </span>
      </div>

      <div className="relative overflow-x-auto">
        <svg width={chartWidth} height={CHART_HEIGHT + 10} className="block" role="img">
          {yTicks.map((tick) => {
            const y = CHART_HEIGHT - (tick / maxValue) * CHART_HEIGHT;
            return (
              <line
                key={tick}
                x1={0}
                x2={chartWidth}
                y1={y}
                y2={y}
                stroke="var(--color-text-5)"
                strokeWidth={1}
              />
            );
          })}

          {data.map((sphere, i) => {
            const groupX = GROUP_GAP + i * (GROUP_WIDTH + GROUP_GAP);
            const countH = Math.max(2, ((sphere.structCount ?? 0) / maxValue) * CHART_HEIGHT);
            const downloadH = Math.max(2, ((sphere.structDownloadCount ?? 0) / maxValue) * CHART_HEIGHT);
            const isHovered = hovered?.index === i;

            return (
              <g
                key={sphere.guidId ?? i}
                onMouseEnter={(e) => trackMouse(e, i)}
                onMouseMove={(e) => trackMouse(e, i)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                <rect
                  x={groupX - 4}
                  y={0}
                  width={GROUP_WIDTH + 8}
                  height={CHART_HEIGHT}
                  rx={4}
                  fill={isHovered ? "var(--color-text-10)" : "transparent"}
                  className="transition-[fill] duration-150"
                />
                <rect
                  x={groupX}
                  y={grown ? CHART_HEIGHT - countH : CHART_HEIGHT}
                  width={BAR_WIDTH}
                  height={grown ? countH : 0}
                  rx={4}
                  className="fill-primary transition-all duration-700 ease-out"
                  style={{ transitionDelay: `${i * 25}ms` }}
                  opacity={isHovered || hovered === null ? 1 : 0.45}
                />
                <rect
                  x={groupX + BAR_WIDTH + BAR_GAP}
                  y={grown ? CHART_HEIGHT - downloadH : CHART_HEIGHT}
                  width={BAR_WIDTH}
                  height={grown ? downloadH : 0}
                  rx={4}
                  className="fill-secondary transition-all duration-700 ease-out"
                  style={{ transitionDelay: `${i * 25 + 60}ms` }}
                  opacity={isHovered || hovered === null ? 1 : 0.45}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {hoveredSphere && (
        <div
          className="absolute z-50 bg-white rounded-lg shadow-2xl border border-gray-100 px-4 py-3 text-sm pointer-events-none"
          style={{ left: hovered!.x + 14, top: hovered!.y + 14 }}
        >
          <p className="font-medium text-black mb-2">{getLocalizedText(hoveredSphere.title)}</p>
          <p className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-black/60">
              <span className="w-2 h-2 rounded-full bg-primary" />
              {t("statistics.datasetsLegend")}
            </span>
            <span className="font-semibold text-primary">{hoveredSphere.structCount}</span>
          </p>
          <p className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-black/60">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              {t("statistics.downloadsLegend")}
            </span>
            <span className="font-semibold text-secondary">{hoveredSphere.structDownloadCount}</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default SphereStatsChart;
