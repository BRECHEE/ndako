import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Spinner({
  size = 'md',
  className,
  label,
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-ink/60', className)} role="status">
      <Loader2
        className={cn(
          'animate-spin text-secondary-500',
          size === 'sm' && 'size-4',
          size === 'md' && 'size-5',
          size === 'lg' && 'size-8',
        )}
        aria-hidden="true"
      />
      {label ? <span className="text-sm">{label}</span> : <span className="sr-only">Chargement…</span>}
    </span>
  );
}

/** Chargement pleine page (suspense de route, attente de session…). */
export function PageLoader({ label = 'Chargement en cours…' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-primary-800 text-accent-400">
        <Loader2 className="size-6 animate-spin" aria-hidden="true" />
      </span>
      <p className="text-sm font-medium text-ink/60">{label}</p>
    </div>
  );
}

export function FullScreenLoader({ label = 'Chargement de la démonstration…' }: { label?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-background">
      <PageLoader label={label} />
    </div>
  );
}
