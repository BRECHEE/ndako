import { cn } from '@/utils/cn';

interface LogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  className?: string;
  markOnly?: boolean;
}

/** Identité visuelle Ndako : toit stylisé et arche de porte dans un écrin vert profond. */
export function Logo({ variant = 'dark', showTagline = false, className, markOnly = false }: LogoProps) {
  const light = variant === 'light';
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        className={cn(
          'relative grid size-10 shrink-0 place-items-center rounded-xl shadow-sm',
          light ? 'bg-accent-500 text-primary-950' : 'bg-primary-800 text-accent-400',
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" fill="none" className="size-6">
          <path
            d="M5 15.5 16 6l11 9.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M8 14v11.5h16V14"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 25.5v-6.2a3 3 0 0 1 6 0v6.2"
            stroke={light ? '#123C32' : '#C8A96B'}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!markOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display text-[1.55rem] font-semibold tracking-[-0.03em]',
              light ? 'text-white' : 'text-primary-900',
            )}
          >
            Ndako
          </span>
          {showTagline && (
            <span
              className={cn(
                'mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.22em]',
                light ? 'text-primary-100/70' : 'text-primary-700/60',
              )}
            >
              Brazzaville
            </span>
          )}
        </span>
      )}
    </span>
  );
}
