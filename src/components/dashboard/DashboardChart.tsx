import { cn } from '@/utils/cn';
import type { MonthlyActivityPoint } from '@/types/common';

/* ------------------------------------------------------------------ */
/* Graphique à barres groupées (visites & nouvelles annonces)          */
/* ------------------------------------------------------------------ */

interface ActivityBarChartProps {
  data: MonthlyActivityPoint[];
  className?: string;
}

export function ActivityBarChart({ data, className }: ActivityBarChartProps) {
  const maxValue = Math.max(1, ...data.map((point) => Math.max(point.visits, point.new_listings)));
  const roundedMax = Math.ceil(maxValue / 10) * 10;
  const gridSteps = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className={className}>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.76rem] font-medium text-ink/60">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-primary-800" aria-hidden="true" />
          Demandes de visite
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-accent-500" aria-hidden="true" />
          Nouvelles annonces
        </span>
      </div>

      <div className="relative h-56 sm:h-64">
        {/* Grille horizontale + graduations */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
          {gridSteps.map((step) => (
            <div key={step} className="flex items-center gap-2">
              <span className="w-7 shrink-0 text-right text-[0.64rem] tabular-nums text-ink/35">
                {Math.round(roundedMax * step)}
              </span>
              <span className="h-px flex-1 bg-primary-900/8" aria-hidden="true" />
            </div>
          ))}
        </div>

        {/* Barres */}
        <div className="absolute inset-y-0 left-9 right-0 flex items-end justify-between gap-2 sm:gap-4">
          {data.map((point) => {
            const visitsHeight = Math.max((point.visits / roundedMax) * 100, 2);
            const listingsHeight = Math.max((point.new_listings / roundedMax) * 100, 2);
            return (
              <div
                key={point.month}
                className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                aria-label={`${point.label} : ${point.visits} visites, ${point.new_listings} nouvelles annonces`}
                role="img"
              >
                <div className="relative flex h-[calc(100%-1.75rem)] w-full items-end justify-center gap-1 sm:gap-1.5">
                  <div
                    className="w-[22%] max-w-[1.4rem] rounded-t-md bg-gradient-to-t from-primary-900 to-primary-600 transition-all duration-500 group-hover:from-primary-950 group-hover:to-primary-500"
                    style={{ height: `${visitsHeight}%` }}
                    title={`${point.visits} visites`}
                  >
                    <span className="sr-only">{point.visits} visites</span>
                  </div>
                  <div
                    className="w-[22%] max-w-[1.4rem] rounded-t-md bg-gradient-to-t from-accent-600 to-accent-300 transition-all duration-500 group-hover:from-accent-700 group-hover:to-accent-400"
                    style={{ height: `${listingsHeight}%` }}
                    title={`${point.new_listings} nouvelles annonces`}
                  >
                    <span className="sr-only">{point.new_listings} nouvelles annonces</span>
                  </div>
                  {/* Info-bulle au survol */}
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-primary-950 px-2.5 py-1.5 text-[0.68rem] font-semibold text-white shadow-lg group-hover:block">
                    {point.visits} visites · {point.new_listings} annonces
                  </div>
                </div>
                <span className="mt-2 text-[0.68rem] font-medium capitalize text-ink/45">{point.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Graphique en anneau (répartition)                                   */
/* ------------------------------------------------------------------ */

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSegment[];
  centerValue?: string;
  centerLabel?: string;
  className?: string;
  showLegend?: boolean;
}

export function DonutChart({
  data,
  centerValue,
  centerLabel,
  className,
  showLegend = true,
}: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className={cn('flex min-w-0 flex-col items-center gap-6 sm:flex-row sm:items-center', className)}>
      <div className="relative size-44 shrink-0 sm:size-48">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90" role="img" aria-label="Répartition des annonces par statut">
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#EDF1EE" strokeWidth="15" />
          {total > 0 &&
            data.map((segment) => {
              if (segment.value <= 0) return null;
              const fraction = segment.value / total;
              const dash = fraction * circumference;
              const offset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <circle
                  key={segment.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="15"
                  strokeDasharray={`${Math.max(dash - 1.5, 0.5)} ${circumference - Math.max(dash - 1.5, 0.5)}`}
                  strokeDashoffset={offset}
                  className="transition-all duration-700"
                >
                  <title>{`${segment.label} : ${segment.value}`}</title>
                </circle>
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-[1.9rem] font-semibold leading-none text-primary-900">
            {centerValue ?? total}
          </span>
          {centerLabel && (
            <span className="mt-1 max-w-[6.5rem] text-[0.68rem] font-medium uppercase tracking-[0.1em] text-ink/45">
              {centerLabel}
            </span>
          )}
        </div>
      </div>

      {showLegend && (
        <ul className="w-full min-w-0 flex-1 space-y-2.5">
          {data.map((segment) => {
            const percent = total > 0 ? Math.round((segment.value / total) * 100) : 0;
            return (
              <li key={segment.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: segment.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-ink/70">{segment.label}</span>
                </span>
                <span className="shrink-0 tabular-nums text-ink/50">
                  <span className="font-semibold text-primary-900">{segment.value}</span>
                  <span className="ml-1.5 text-[0.72rem]">{percent} %</span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
