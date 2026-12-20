import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Modal } from '@/components/common/Modal';
import { FavoriteButton } from './FavoriteButton';
import { PropertyImage } from './PropertyImage';
import { PROPERTY_TYPE_LABELS } from '@/utils/labels';
import type { PublicProperty } from '@/types/property';
import { cn } from '@/utils/cn';

interface PropertyGalleryProps {
  property: PublicProperty;
}

export function PropertyGallery({ property }: PropertyGalleryProps) {
  const photos = property.photos;
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = photos.length;
  const current = count > 0 ? photos[Math.min(activeIndex, count - 1)] : null;

  const goPrev = useCallback(() => {
    setActiveIndex((index) => (count === 0 ? 0 : (index - 1 + count) % count));
  }, [count]);

  const goNext = useCallback(() => {
    setActiveIndex((index) => (count === 0 ? 0 : (index + 1) % count));
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, goPrev, goNext]);

  return (
    <div>
      <div className="relative aspect-[16/11] overflow-hidden rounded-3xl bg-primary-100 shadow-card sm:aspect-[16/9]">
        <PropertyImage
          src={current?.url}
          alt={current ? `${property.title} — photo ${activeIndex + 1} sur ${count}` : property.title}
          eager
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-primary-950/40 to-transparent"
          aria-hidden="true"
        />

        <div className="pointer-events-none absolute left-4 top-4 z-20 flex flex-wrap gap-2">
          <Badge
            tone="light"
            size="md"
            icon={<ShieldCheck className="size-4 text-emerald-300" aria-hidden="true" />}
          >
            Annonce vérifiée
          </Badge>
          <Badge tone="light" size="md">
            {PROPERTY_TYPE_LABELS[property.property_type]}
          </Badge>
        </div>

        <div className="absolute right-4 top-4 z-20">
          <FavoriteButton propertyId={property.id} propertyTitle={property.title} />
        </div>

        {count > 0 && (
          <>
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  className="absolute left-3 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-primary-900 shadow-md backdrop-blur transition-all hover:scale-105 hover:bg-white sm:left-4"
                  aria-label="Photo précédente"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="absolute right-3 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-primary-900 shadow-md backdrop-blur transition-all hover:scale-105 hover:bg-white sm:right-4"
                  aria-label="Photo suivante"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-4 right-4 z-20 inline-flex items-center gap-2 rounded-full bg-primary-950/65 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition-colors hover:bg-primary-950/80"
              aria-label="Ouvrir la galerie en plein écran"
            >
              <Images className="size-4" aria-hidden="true" />
              {activeIndex + 1} / {count}
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="no-scrollbar mt-3.5 flex gap-2.5 overflow-x-auto pb-1">
          {photos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Afficher la photo ${index + 1}`}
              aria-current={index === activeIndex}
              className={cn(
                'relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-background transition-all sm:w-28',
                index === activeIndex
                  ? 'ring-primary-800'
                  : 'opacity-70 ring-transparent hover:opacity-100',
              )}
            >
              <PropertyImage src={photo.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title="Galerie photos"
        description={`${property.title} — photo ${activeIndex + 1} sur ${count}`}
        size="xl"
      >
        <div className="relative overflow-hidden rounded-2xl bg-primary-950">
          <PropertyImage
            src={current?.url}
            alt={`${property.title} — photo ${activeIndex + 1}`}
            className="max-h-[68dvh] min-h-[240px] w-full object-contain"
            eager
          />
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-primary-900 shadow-md transition-transform hover:scale-105"
                aria-label="Photo précédente"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-primary-900 shadow-md transition-transform hover:scale-105"
                aria-label="Photo suivante"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        {count > 1 && (
          <div className="no-scrollbar mt-4 flex justify-center gap-2 overflow-x-auto">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Afficher la photo ${index + 1}`}
                className={cn(
                  'h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition-all',
                  index === activeIndex ? 'ring-primary-800' : 'opacity-60 ring-transparent hover:opacity-100',
                )}
              >
                <PropertyImage src={photo.url} alt="" />
              </button>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
