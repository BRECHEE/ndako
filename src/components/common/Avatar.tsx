import { cn } from '@/utils/cn';
import { getInitials } from '@/utils/validators';

const PALETTES = [
  'bg-primary-100 text-primary-800',
  'bg-secondary-100 text-secondary-800',
  'bg-accent-100 text-accent-800',
  'bg-sky-100 text-sky-800',
  'bg-rose-100 text-rose-800',
  'bg-violet-100 text-violet-800',
];

function paletteFor(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 997;
  }
  return PALETTES[hash % PALETTES.length];
}

interface AvatarProps {
  firstName: string;
  lastName: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ firstName, lastName, size = 'md', className }: AvatarProps) {
  const full = `${firstName} ${lastName}`;
  return (
    <span
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full font-bold uppercase tracking-wide',
        paletteFor(full),
        size === 'xs' && 'size-7 text-[0.62rem]',
        size === 'sm' && 'size-9 text-[0.7rem]',
        size === 'md' && 'size-11 text-xs',
        size === 'lg' && 'size-16 text-base',
        className,
      )}
      aria-hidden="true"
    >
      {getInitials(firstName, lastName)}
    </span>
  );
}
