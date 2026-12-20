import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin, Star } from 'lucide-react';
import { PropertyImage } from './PropertyImage';
import { formatCurrency } from '@/utils/formatCurrency';
import type { NeighborhoodWithStats } from '@/types/neighborhood';
import { cn } from '@/utils/cn';

interface NeighborhoodCardProps {
  neighborhood: NeighborhoodWithStats;
  variant?: 'default' | 'compact';
  className?: string;
}

export function NeighborhoodCard({ neighborhood, variant = 'default', className }: NeighborhoodCardProps) {
  const count = neighborhood.available_properties;
  const countLabel = `${count} logement${count > 1 ? 's' : ''} disponible${count > 1 ? 's' : ''}`;

  if (variant === 'compact') {
    return (
      <Link
        to={`/properties?neighborhood=${neighborhood.id}`}
        className={cn(
          'group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-primary-900 shadow-float transition-transform duration-300 hover:-translate-y-1',
          className,
        )}
        aria-label={`${neighborhood.name} — ${countLabel}`}
      >
        <PropertyImage
          src={neighborhood.image_url}
          alt={`Quartier de ${neighborhood.name} à Brazzaville`}
          className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/35 to-primary-950/10"
          aria-hidden="true"
        />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="rounded-full bg-primary-950/50 px-3 py-1.5 text-[0.7rem] font-semibold text-white backdrop-blur-md">
            {count} logement{count > 1 ? 's' : ''}
          </span>
          {neighborhood.is_popular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-500 px-2.5 py-1.5 text-[0.66rem] font-bold uppercase tracking-wide text-primary-950">
              <Star className="size-3 fill-current" aria-hidden="true" />
              Populaire
            </span>
          )}
        </div>
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="flex items-center gap-1.5 text-[0.74rem] font-medium text-accent-300">
            <MapPin className="size-3.5" aria-hidden="true" />
            {neighborhood.commune}
          </p>
          <div className="mt-1 flex items-end justify-between gap-3">
            <h3 className="font-display text-[1.65rem] font-semibold leading-tight text-white">
              {neighborhood.name}
            </h3>
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:bg-accent-500 group-hover:text-primary-950">
              <ArrowUpRight className="size-[1.1rem]" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-1 text-[0.8rem] text-primary-100/70">
            {neighborhood.min_price
              ? `À partir de ${formatCurrency(neighborhood.min_price)} / mois`
              : 'Aucune annonce publiée pour le moment'}
          </p>
        </div>
      </Link>
    );
  }

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-3xl border border-primary-900/8 bg-white shadow-[0_1px_2px_rgba(18,60,50,0.04),0_14px_34px_-24px_rgba(18,60,50,0.22)] transition-all duration-300 hover:-translate-y-1 hover:shadow-card',
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-primary-100">
        <PropertyImage
          src={neighborhood.image_url}
          alt={`Quartier de ${neighborhood.name} à Brazzaville — photo illustrative`}
          className="transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary-950/35 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/95 px-3 py-1.5 text-[0.7rem] font-semibold text-primary-900 shadow-sm backdrop-blur">
            {count} logement{count > 1 ? 's' : ''} disponible{count > 1 ? 's' : ''}
          </span>
          {neighborhood.is_popular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-500 px-2.5 py-1.5 text-[0.66rem] font-bold uppercase tracking-wide text-primary-950 shadow-sm">
              <Star className="size-3 fill-current" aria-hidden="true" />
              Populaire
            </span>
          )}
        </div>
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-primary-950/55 px-3 py-1.5 text-[0.7rem] font-medium text-white backdrop-blur-sm">
          <MapPin className="size-3.5 text-accent-300" aria-hidden="true" />
          {neighborhood.commune}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-2xl font-semibold text-primary-900">{neighborhood.name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/62">{neighborhood.description}</p>

        {neighborhood.highlights.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {neighborhood.highlights.slice(0, 3).map((highlight) => (
              <span
                key={highlight}
                className="rounded-full border border-primary-900/8 bg-primary-50/70 px-2.5 py-1 text-[0.72rem] font-medium text-primary-800"
              >
                {highlight}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 [margin-top:1.25rem]">
          <p className="flex flex-col leading-tight">
            <span className="text-[0.68rem] font-medium uppercase tracking-[0.1em] text-ink/45">
              Loyer minimum
            </span>
            <span className="mt-0.5 font-display text-lg font-semibold text-primary-900">
              {neighborhood.min_price ? `${formatCurrency(neighborhood.min_price)} / mois` : '—'}
            </span>
          </p>
          <Link
            to={`/properties?neighborhood=${neighborhood.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-800 px-4 py-2.5 text-[0.78rem] font-semibold text-white transition-colors hover:bg-primary-700"
          >
            Explorer
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
