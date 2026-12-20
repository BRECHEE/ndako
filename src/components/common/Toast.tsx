import { createPortal } from 'react-dom';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem } from '@/contexts/ToastContext';
import { cn } from '@/utils/cn';

const CONFIG = {
  success: {
    icon: CheckCircle2,
    accent: 'bg-emerald-500',
    iconColor: 'text-emerald-600',
    label: 'Succès',
  },
  error: {
    icon: AlertCircle,
    accent: 'bg-red-500',
    iconColor: 'text-red-600',
    label: 'Erreur',
  },
  info: {
    icon: Info,
    accent: 'bg-secondary-500',
    iconColor: 'text-secondary-600',
    label: 'Information',
  },
} as const;

interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[130] flex flex-col items-end gap-2.5 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-sm"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((item) => {
        const config = CONFIG[item.type];
        const Icon = config.icon;
        return (
          <div
            key={item.id}
            role={item.type === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto relative flex w-full animate-toast-in items-start gap-3 overflow-hidden rounded-2xl border border-primary-900/8 bg-white py-3.5 pl-4 pr-3 shadow-float"
          >
            <span className={cn('absolute inset-y-0 left-0 w-1', config.accent)} aria-hidden="true" />
            <Icon className={cn('mt-0.5 size-5 shrink-0', config.iconColor)} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-primary-900">{item.title}</p>
              {item.message && (
                <p className="mt-0.5 text-[0.82rem] leading-relaxed text-ink/65">{item.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(item.id)}
              className="-mr-0.5 grid size-7 shrink-0 place-items-center rounded-full text-ink/40 transition-colors hover:bg-primary-50 hover:text-primary-900"
              aria-label={`Fermer la notification : ${item.title}`}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
