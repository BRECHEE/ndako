import type { ReactNode } from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from './Button';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description?: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  loading?: boolean;
  confirmDisabled?: boolean;
  hideCancel?: boolean;
}

/** Boîte de dialogue de confirmation réutilisable (actions sensibles). */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  variant = 'primary',
  loading = false,
  confirmDisabled = false,
  hideCancel = false,
}: ConfirmDialogProps) {
  const danger = variant === 'danger';
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!loading) onClose();
      }}
      title={title}
      size="sm"
      closeOnBackdrop={!loading}
      hideCloseButton={loading}
      icon={
        <span
          className={cn(
            'grid size-10 place-items-center rounded-2xl',
            danger ? 'bg-red-50 text-red-600' : 'bg-secondary-50 text-secondary-600',
          )}
        >
          {danger ? (
            <AlertTriangle className="size-5" aria-hidden="true" />
          ) : (
            <ShieldCheck className="size-5" aria-hidden="true" />
          )}
        </span>
      }
      footer={
        <>
          {!hideCancel && (
            <Button variant="outline" onClick={onClose} disabled={loading}>
              {cancelLabel}
            </Button>
          )}
          <Button
            variant={danger ? 'danger' : 'primary'}
            onClick={() => void onConfirm()}
            loading={loading}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {description && <p className="text-sm leading-relaxed text-ink/70">{description}</p>}
      {children && <div className={cn(description && 'mt-4')}>{children}</div>}
    </Modal>
  );
}
