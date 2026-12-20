import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface FieldWrapperProps {
  label?: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export function FieldWrapper({
  label,
  htmlFor,
  error,
  hint,
  required,
  className,
  children,
}: FieldWrapperProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-[0.82rem] font-semibold text-primary-900">
          {label}
          {required && <span className="ml-0.5 text-accent-600">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-[0.78rem] font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[0.78rem] text-ink/55">{hint}</p>
      ) : null}
    </div>
  );
}

export const fieldControlStyles =
  'w-full rounded-xl border border-primary-900/12 bg-white px-3.5 text-sm text-ink placeholder:text-ink/35 transition-colors focus:border-secondary-500 focus:outline-none focus:ring-4 focus:ring-secondary-500/12 disabled:cursor-not-allowed disabled:bg-primary-50/60 disabled:text-ink/50 aria-invalid:border-red-400 aria-invalid:ring-red-500/10';

export interface InputProps extends ComponentPropsWithRef<'input'> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  containerClassName?: string;
}

export function Input({
  label,
  error,
  hint,
  leftIcon,
  rightSlot,
  containerClassName,
  className,
  id,
  required,
  ref,
  ...rest
}: InputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <FieldWrapper
      label={label}
      htmlFor={inputId}
      error={error}
      hint={hint}
      required={required}
      className={containerClassName}
    >
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink/40">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          className={cn(
            fieldControlStyles,
            'h-11',
            leftIcon && 'pl-10',
            rightSlot && 'pr-11',
            className,
          )}
          {...rest}
        />
        {rightSlot && (
          <span className="absolute inset-y-0 right-1.5 flex items-center">{rightSlot}</span>
        )}
      </div>
    </FieldWrapper>
  );
}
