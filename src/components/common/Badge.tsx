import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeTone =
  | 'neutral'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline'
  | 'light';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-primary-50 text-primary-800',
  primary: 'bg-primary-800 text-white',
  secondary: 'bg-secondary-100 text-secondary-800',
  accent: 'bg-accent-100 text-accent-800',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-red-50 text-red-700',
  info: 'bg-sky-50 text-sky-700',
  outline: 'border border-primary-900/15 bg-white/70 text-primary-900',
  light: 'bg-white/15 text-white backdrop-blur-sm',
};

const DOTS: Record<BadgeTone, string> = {
  neutral: 'bg-primary-700',
  primary: 'bg-accent-400',
  secondary: 'bg-secondary-500',
  accent: 'bg-accent-600',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  info: 'bg-sky-500',
  outline: 'bg-primary-700',
  light: 'bg-emerald-300',
};

interface BadgeProps {
  tone?: BadgeTone;
  size?: 'sm' | 'md';
  dot?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = 'neutral', size = 'sm', dot = false, icon, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-1 text-[0.7rem]' : 'px-3 py-1.5 text-xs',
        TONES[tone],
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', DOTS[tone])} aria-hidden="true" />}
      {icon}
      {children}
    </span>
  );
}
