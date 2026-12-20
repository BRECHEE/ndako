import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-primary-900/8 bg-white shadow-[0_1px_2px_rgba(18,60,50,0.04),0_12px_30px_-22px_rgba(18,60,50,0.18)]',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
