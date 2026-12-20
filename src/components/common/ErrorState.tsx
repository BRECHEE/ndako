import type { ReactNode } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/utils/cn';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Une erreur est survenue',
  message = 'Impossible de charger ces informations pour le moment. Réessayez dans quelques instants.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-3xl border border-red-100 bg-red-50/50 px-6 py-10 text-center',
        className,
      )}
      role="alert"
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-red-100 text-red-600">
        <AlertTriangle className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-primary-900">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink/65">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry} leftIcon={<RotateCw className="size-4" />}>
          Réessayer
        </Button>
      )}
    </div>
  );
}

/** Message d'erreur compact en ligne (formulaires, actions). */
export function InlineError({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 px-3.5 py-3 text-sm text-red-700',
        className,
      )}
      role="alert"
    >
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
