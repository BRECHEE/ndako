import { useId, type ComponentPropsWithRef } from 'react';
import { cn } from '@/utils/cn';
import { FieldWrapper, fieldControlStyles } from './Input';

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export function Textarea({
  label,
  error,
  hint,
  containerClassName,
  className,
  id,
  required,
  rows = 4,
  ref,
  ...rest
}: TextareaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldWrapper
      label={label}
      htmlFor={fieldId}
      error={error}
      hint={hint}
      required={required}
      className={containerClassName}
    >
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={error ? true : undefined}
        className={cn(fieldControlStyles, 'resize-y py-3 leading-relaxed', className)}
        {...rest}
      />
    </FieldWrapper>
  );
}
