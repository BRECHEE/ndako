import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PaginationMeta } from '@/types/common';
import { cn } from '@/utils/cn';

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
}

function getPageWindow(current: number, last: number): (number | 'ellipsis')[] {
  if (last <= 7) return Array.from({ length: last }, (_, index) => index + 1);
  const pages = new Set<number>([1, last, current, current - 1, current + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= last).sort((a, b) => a - b);
  const result: (number | 'ellipsis')[] = [];
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && page - previous > 1) result.push('ellipsis');
    result.push(page);
  });
  return result;
}

export function Pagination({ meta, onPageChange, className }: PaginationProps) {
  const { current_page, last_page, per_page, total } = meta;
  if (total === 0) return null;

  const start = (current_page - 1) * per_page + 1;
  const end = Math.min(current_page * per_page, total);

  return (
    <nav
      className={cn('flex flex-col items-center justify-between gap-4 sm:flex-row', className)}
      aria-label="Pagination des résultats"
    >
      <p className="text-sm text-ink/60">
        Affichage de <span className="font-semibold text-primary-900">{start}</span> à{' '}
        <span className="font-semibold text-primary-900">{end}</span> sur{' '}
        <span className="font-semibold text-primary-900">{total}</span> logement{total > 1 ? 's' : ''}
      </p>

      {last_page > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(current_page - 1)}
            disabled={current_page <= 1}
            className="grid size-10 place-items-center rounded-xl border border-primary-900/10 bg-white text-primary-900 transition-colors hover:border-primary-900/25 hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Page précédente"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>

          {getPageWindow(current_page, last_page).map((item, index) =>
            item === 'ellipsis' ? (
              <span key={`ellipsis-${index}`} className="px-1.5 text-sm text-ink/40" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                aria-current={item === current_page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                className={cn(
                  'size-10 rounded-xl text-sm font-semibold transition-colors',
                  item === current_page
                    ? 'bg-primary-800 text-white shadow-sm'
                    : 'border border-transparent text-primary-900/75 hover:border-primary-900/10 hover:bg-white',
                )}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPageChange(current_page + 1)}
            disabled={current_page >= last_page}
            className="grid size-10 place-items-center rounded-xl border border-primary-900/10 bg-white text-primary-900 transition-colors hover:border-primary-900/25 hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Page suivante"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </nav>
  );
}
