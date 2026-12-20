import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PropertyImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  eager?: boolean;
}

/** Image d'annonce avec repli élégant si l'URL est absente ou indisponible. */
export function PropertyImage({ src, alt, className, eager = false }: PropertyImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          'flex size-full items-center justify-center bg-gradient-to-br from-primary-100 via-primary-50 to-accent-100 text-primary-700/35',
          className,
        )}
        role="img"
        aria-label={alt}
      >
        <Building2 className="size-10" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={cn('size-full object-cover', className)}
    />
  );
}
