import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Armchair,
  BedSingle,
  Building2,
  Gem,
  House,
  type LucideIcon,
} from 'lucide-react';
import { PropertyImage } from './PropertyImage';
import { PROPERTY_TYPE_LABELS, PROPERTY_TYPE_PLURALS } from '@/utils/labels';
import type { PropertyType } from '@/types/property';
import { cn } from '@/utils/cn';

export const PROPERTY_TYPE_ICONS: Record<PropertyType, LucideIcon> = {
  chambre: BedSingle,
  studio: Armchair,
  appartement: Building2,
  maison: House,
  villa: Gem,
};

interface PropertyTypeCardProps {
  type: PropertyType;
  count: number;
  imageUrl: string;
  className?: string;
}

export function PropertyTypeCard({ type, count, imageUrl, className }: PropertyTypeCardProps) {
  const Icon = PROPERTY_TYPE_ICONS[type];
  return (
    <Link
      to={`/properties?type=${type}`}
      className={cn(
        'group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-3xl bg-primary-900 p-5 text-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-card',
        className,
      )}
      aria-label={`${PROPERTY_TYPE_PLURALS[type]} : ${count} annonce${count > 1 ? 's' : ''} disponible${count > 1 ? 's' : ''}`}
    >
      <PropertyImage
        src={imageUrl}
        alt={`${PROPERTY_TYPE_LABELS[type]} à louer à Brazzaville`}
        className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-primary-950/95 via-primary-950/35 to-primary-950/20"
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between">
        <span className="grid size-11 place-items-center rounded-2xl border border-white/20 bg-white/15 text-white backdrop-blur-md">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="grid size-9 place-items-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:bg-accent-500 group-hover:text-primary-950 group-hover:opacity-100">
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="relative">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-accent-300">
          {count} annonce{count > 1 ? 's' : ''} disponible{count > 1 ? 's' : ''}
        </p>
        <h3 className="mt-1.5 font-display text-2xl font-semibold text-white">
          {PROPERTY_TYPE_PLURALS[type]}
        </h3>
      </div>
    </Link>
  );
}
