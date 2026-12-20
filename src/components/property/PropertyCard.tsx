import { Link } from 'react-router-dom';
import { ArrowUpRight, Bath, BedDouble, MapPin, Maximize, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { FavoriteButton } from './FavoriteButton';
import { PropertyImage } from './PropertyImage';
import { PROPERTY_TYPE_LABELS } from '@/utils/labels';
import { formatCurrency } from '@/utils/formatCurrency';
import type { PublicProperty } from '@/types/property';
import { cn } from '@/utils/cn';

interface PropertyCardProps {
  property: PublicProperty;
  neighborhoodName?: string;
  className?: string;
  /** Met en avant la première image (hero, premiers résultats). */
  eager?: boolean;
}

export function PropertyCard({ property, neighborhoodName, className, eager = false }: PropertyCardProps) {
  const cover = property.photos[0]?.url;
  const typeLabel = PROPERTY_TYPE_LABELS[property.property_type];

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-3xl border border-primary-900/8 bg-white shadow-[0_1px_2px_rgba(18,60,50,0.04),0_14px_34px_-24px_rgba(18,60,50,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-primary-900/12 hover:shadow-card',
        className,
      )}
    >
      {/* Lien étiré : rend toute la carte cliquable sans imbriquer d'éléments interactifs. */}
      <Link
        to={`/properties/${property.id}`}
        className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500"
        aria-label={`Voir le logement : ${property.title}`}
      >
        <span className="sr-only">Voir le détail</span>
      </Link>

      <div className="relative aspect-[4/3] overflow-hidden bg-primary-50">
        <PropertyImage
          src={cover}
          alt={`${property.title} — ${typeLabel} à ${neighborhoodName ?? 'Brazzaville'}`}
          eager={eager}
          className="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary-950/35 to-transparent"
          aria-hidden="true"
        />

        <div className="pointer-events-none absolute left-3.5 top-3.5 z-20 flex flex-wrap items-center gap-2">
          <Badge tone="light" icon={<ShieldCheck className="size-3.5 text-emerald-300" aria-hidden="true" />}>
            Vérifié
          </Badge>
          <Badge tone="light">{typeLabel}</Badge>
        </div>

        <div className="absolute right-3.5 top-3.5 z-20">
          <FavoriteButton propertyId={property.id} propertyTitle={property.title} />
        </div>

        {property.photos.length > 1 && (
          <span className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 rounded-full bg-primary-950/55 px-2.5 py-1 text-[0.68rem] font-semibold text-white backdrop-blur-sm">
            {property.photos.length} photos
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-[0.78rem] font-medium text-ink/55">
          <MapPin className="size-3.5 shrink-0 text-secondary-500" aria-hidden="true" />
          <span className="truncate">{neighborhoodName ?? 'Brazzaville'}</span>
          <span className="text-ink/25">·</span>
          <span className="truncate">{property.reference}</span>
        </p>

        <h3 className="mt-2 line-clamp-2 font-display text-[1.18rem] font-semibold leading-snug text-primary-900 transition-colors group-hover:text-primary-700">
          {property.title}
        </h3>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8rem] text-ink/65">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="size-4 text-primary-600" aria-hidden="true" />
            {property.bedrooms} ch.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="size-4 text-primary-600" aria-hidden="true" />
            {property.bathrooms} sdb
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize className="size-4 text-primary-600" aria-hidden="true" />
            {property.surface_area} m²
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-3 border-t border-line pt-4">
          <p className="flex flex-col leading-tight">
            <span className="text-[0.68rem] font-medium uppercase tracking-[0.12em] text-ink/45">
              Loyer mensuel
            </span>
            <span className="mt-1 font-display text-[1.3rem] font-semibold text-primary-900">
              {formatCurrency(property.monthly_price)}
              <span className="ml-0.5 font-sans text-[0.72rem] font-medium text-ink/45">/mois</span>
            </span>
          </p>
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-50 text-primary-800 transition-all duration-300 group-hover:bg-primary-800 group-hover:text-white"
            aria-hidden="true"
          >
            <ArrowUpRight className="size-[1.1rem]" />
          </span>
        </div>
      </div>
    </article>
  );
}

export function PropertyCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-primary-900/8 bg-white">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-3 w-1/3 rounded-full" />
        <div className="skeleton h-5 w-5/6 rounded-lg" />
        <div className="skeleton h-5 w-3/5 rounded-lg" />
        <div className="flex gap-3 pt-1">
          <div className="skeleton h-3.5 w-14 rounded-full" />
          <div className="skeleton h-3.5 w-14 rounded-full" />
          <div className="skeleton h-3.5 w-14 rounded-full" />
        </div>
        <div className="flex items-center justify-between border-t border-line pt-4">
          <div className="skeleton h-7 w-32 rounded-lg" />
          <div className="skeleton size-10 rounded-full" />
        </div>
      </div>
    </div>
  );
}
