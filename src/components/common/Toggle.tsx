import { useId } from 'react';
import { cn } from '@/utils/cn';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}

export function Toggle({ checked, onChange, label, description, disabled = false, id }: ToggleProps) {
  const autoId = useId();
  const toggleId = id ?? autoId;

  const button = (
    <button
      type="button"
      id={toggleId}
      role="switch"
      aria-checked={checked}
      aria-label={label && !description ? label : undefined}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-secondary-500' : 'bg-primary-900/15',
      )}
    >
      <span
        className={cn(
          'inline-block size-[1.15rem] rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-[1.52rem]' : 'translate-x-[0.17rem]',
        )}
      />
    </button>
  );

  if (!label && !description) return button;

  return (
    <div className={cn('flex items-start justify-between gap-4')}>
      <label htmlFor={toggleId} className={cn('min-w-0', disabled ? 'cursor-not-allowed' : 'cursor-pointer')}>
        {label && <span className="block text-sm font-semibold text-primary-900">{label}</span>}
        {description && (
          <span className="mt-0.5 block text-[0.82rem] leading-relaxed text-ink/60">{description}</span>
        )}
      </label>
      {button}
    </div>
  );
}
