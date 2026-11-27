import type { IndicatorHistoryPoint } from "@/lib/editorial/indicators";

interface IndicatorSparklineChartProps {
  history: readonly IndicatorHistoryPoint[];
  accentColor?: string;
  height?: number;
}

/**
 * Pure SSR SVG area/line chart for economic & labor indicators (zero client JS, zero CLS).
 */
export default function IndicatorSparklineChart({
  history,
  accentColor = "#0A2540",
  height = 170,
}: IndicatorSparklineChartProps) {
  if (history.length < 2) {
    return null;
  }

  const width = 460;
  const padLeft = 48;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const values = history.map((p) => p.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const range = rawMax - rawMin || Math.max(Math.abs(rawMax) * 0.1, 1);
  const minVal = rawMin - range * 0.15;
  const maxVal = rawMax + range * 0.15;

  const points = history.map((pt, idx) => {
    const x = padLeft + (idx / (history.length - 1)) * innerW;
    const y = padTop + innerH - ((pt.value - minVal) / (maxVal - minVal)) * innerH;
    return { x, y, pt };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`;

  const midY = padTop + innerH / 2;
  const midVal = (minVal + maxVal) / 2;
  const gradientId = `applin-chart-grad-${accentColor.replace(/[^a-zA-Z0-9]/g, "")}`;

  const formatAxis = (val: number) =>
    val.toLocaleString("pt-BR", { maximumFractionDigits: val >= 100 ? 0 : 1 });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto overflow-visible select-none"
      role="img"
      aria-label="Gráfico de evolução histórica do indicador"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {/* Horizontal gridlines */}
      {[padTop, midY, padTop + innerH].map((yPos, idx) => (
        <line
          key={idx}
          x1={padLeft}
          y1={yPos}
          x2={width - padRight}
          y2={yPos}
          stroke="currentColor"
          className="text-zinc-200 dark:text-zinc-800"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
      ))}

      {/* Y-axis labels */}
      <text x={padLeft - 6} y={padTop + 4} textAnchor="end" className="fill-zinc-400 text-[10px] tabular-nums">
        {formatAxis(maxVal)}
      </text>
      <text x={padLeft - 6} y={midY + 3} textAnchor="end" className="fill-zinc-400 text-[10px] tabular-nums">
        {formatAxis(midVal)}
      </text>
      <text x={padLeft - 6} y={padTop + innerH + 3} textAnchor="end" className="fill-zinc-400 text-[10px] tabular-nums">
        {formatAxis(minVal)}
      </text>

      {/* Area + Line */}
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path d={linePath} fill="none" stroke={accentColor} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />

      {/* End dot */}
      <circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r="3.5"
        fill={accentColor}
        stroke="#ffffff"
        strokeWidth="1.5"
      />

      {/* X-axis first, middle, last labels */}
      <text x={points[0].x} y={height - 6} textAnchor="start" className="fill-zinc-400 text-[10px] tabular-nums">
        {points[0].pt.label}
      </text>
      {points.length > 2 && (
        <text
          x={points[Math.floor(points.length / 2)].x}
          y={height - 6}
          textAnchor="middle"
          className="fill-zinc-400 text-[10px] tabular-nums"
        >
          {points[Math.floor(points.length / 2)].pt.label}
        </text>
      )}
      <text x={points[points.length - 1].x} y={height - 6} textAnchor="end" className="fill-zinc-400 text-[10px] tabular-nums">
        {points[points.length - 1].pt.label}
      </text>
    </svg>
  );
}
