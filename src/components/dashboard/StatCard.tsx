import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';

const TONES = {
  primary: { icon: 'bg-primary-50 text-primary-800', accent: 'bg-primary-800' },
  secondary: { icon: 'bg-secondary-50 text-secondary-700', accent: 'bg-secondary-500' },
  accent: { icon: 'bg-accent-50 text-accent-700', accent: 'bg-accent-500' },
  sky: { icon: 'bg-sky-50 text-sky-700', accent: 'bg-sky-500' },
  rose: { icon: 'bg-rose-50 text-rose-600', accent: 'bg-rose-500' },
  amber: { icon: 'bg-amber-50 text-amber-700', accent: 'bg-amber-500' },
} as const;

export type StatTone = keyof typeof TONES;

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: StatTone;
  hint?: string;
  to?: string;
  linkLabel?: string;
  className?: string;
}

/** Carte d'indicateur clé pour les tableaux de bord. */
export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'primary',
  hint,
  to,
  linkLabel = 'Voir le détail',
  className,
}: StatCardProps) {
  const palette = TONES[tone];

  const content = (
    <>
      <span className={cn('absolute inset-x-0 top-0 h-1', palette.accent)} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.76rem] font-semibold uppercase tracking-[0.1em] text-ink/50">{label}</p>
        <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', palette.icon)}>
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-3 font-display text-[2rem] font-semibold leading-none text-primary-900">{value}</p>
      {hint && <p className="mt-2 text-[0.8rem] leading-relaxed text-ink/55">{hint}</p>}
      {to && (
        <span className="mt-4 inline-flex items-center gap-1 text-[0.78rem] font-semibold text-secondary-700">
          {linkLabel}
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </span>
      )}
    </>
  );

  const classes = cn(
    'relative block overflow-hidden rounded-2xl border border-primary-900/8 bg-white p-5 pt-6 shadow-[0_1px_2px_rgba(18,60,50,0.04),0_12px_30px_-24px_rgba(18,60,50,0.2)]',
    to && 'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card',
    className,
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  return <div className={classes}>{content}</div>;
}
