import { useId } from 'react';
import {
  CarFront,
  Check,
  Droplets,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import {
  ALL_AMENITIES,
  type AmenityKey,
  type PropertyFilterState,
} from '@/utils/propertyFilters';
import { countActiveFilters } from '@/utils/propertyFilters';
import {
  BEDROOM_OPTIONS,
  PROPERTY_TYPE_LABELS,
  PROPERTY_TYPE_PLURALS,
} from '@/utils/labels';
import { PROPERTY_TYPES, type PropertyType } from '@/types/property';
import type { NeighborhoodWithStats } from '@/types/neighborhood';
import { cn } from '@/utils/cn';

const AMENITY_META: Record<AmenityKey, { label: string; icon: LucideIcon }> = {
  water: { label: 'Eau courante', icon: Droplets },
  electricity: { label: 'Électricité', icon: Zap },
  parking: { label: 'Parking', icon: CarFront },
};

interface PropertyFiltersPanelProps {
  filters: PropertyFilterState;
  neighborhoods: NeighborhoodWithStats[];
  onChange: (patch: Partial<PropertyFilterState>) => void;
  onReset: () => void;
  hideTitle?: boolean;
  className?: string;
}

export function PropertyFiltersPanel({
  filters,
  neighborhoods,
  onChange,
  onReset,
  hideTitle = false,
  className,
}: PropertyFiltersPanelProps) {
  const uid = useId();
  const activeCount = countActiveFilters(filters);

  const toggleAmenity = (key: AmenityKey) => {
    const next = filters.amenities.includes(key)
      ? filters.amenities.filter((item) => item !== key)
      : [...filters.amenities, key];
    onChange({ amenities: next });
  };

  const parsePrice = (raw: string): number | null => {
    if (raw.trim() === '') return null;
    const value = Number(raw);
    return Number.isFinite(value) && value > 0 ? Math.round(value) : null;
  };

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {!hideTitle && (
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-primary-900">
            <SlidersHorizontal className="size-[1.1rem] text-secondary-600" aria-hidden="true" />
            Filtres
          </h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-primary-800 px-2.5 py-0.5 text-[0.7rem] font-bold text-white">
              {activeCount} actif{activeCount > 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}

      <Input
        id={`${uid}-q`}
        label="Recherche"
        placeholder="Titre, référence, quartier…"
        value={filters.q}
        onChange={(event) => onChange({ q: event.target.value })}
        leftIcon={<Search className="size-4" aria-hidden="true" />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <Select
          id={`${uid}-type`}
          label="Type de logement"
          value={filters.type}
          onChange={(event) => onChange({ type: event.target.value as PropertyType | 'all' })}
          options={[
            { value: 'all', label: 'Tous les types' },
            ...PROPERTY_TYPES.map((type) => ({
              value: type,
              label: PROPERTY_TYPE_PLURALS[type],
            })),
          ]}
        />

        <Select
          id={`${uid}-neighborhood`}
          label="Quartier"
          value={filters.neighborhood}
          onChange={(event) => onChange({ neighborhood: event.target.value })}
          options={[
            { value: 'all', label: 'Tous les quartiers' },
            ...neighborhoods.map((item) => ({
              value: item.id,
              label: `${item.name} (${item.available_properties})`,
            })),
          ]}
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-[0.82rem] font-semibold text-primary-900">
          Budget mensuel <span className="font-normal text-ink/45">(FCFA)</span>
        </legend>
        <div className="grid grid-cols-2 gap-2.5">
          <Input
            id={`${uid}-min`}
            type="number"
            min={0}
            step={10000}
            inputMode="numeric"
            placeholder="Minimum"
            aria-label="Loyer minimum en FCFA"
            value={filters.min_price ?? ''}
            onChange={(event) => onChange({ min_price: parsePrice(event.target.value) })}
          />
          <Input
            id={`${uid}-max`}
            type="number"
            min={0}
            step={10000}
            inputMode="numeric"
            placeholder="Maximum"
            aria-label="Loyer maximum en FCFA"
            value={filters.max_price ?? ''}
            onChange={(event) => onChange({ max_price: parsePrice(event.target.value) })}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-[0.82rem] font-semibold text-primary-900">
          Chambres <span className="font-normal text-ink/45">(minimum)</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {BEDROOM_OPTIONS.map((option) => {
            const active = filters.bedrooms === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ bedrooms: active ? null : option.value })}
                className={cn(
                  'h-10 min-w-[3.1rem] rounded-xl border px-3 text-sm font-semibold transition-colors',
                  active
                    ? 'border-primary-800 bg-primary-800 text-white'
                    : 'border-primary-900/10 bg-white text-primary-900/75 hover:border-primary-900/25 hover:bg-primary-50/60',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-[0.82rem] font-semibold text-primary-900">Équipements</legend>
        <div className="flex flex-col gap-2">
          {ALL_AMENITIES.map((key) => {
            const active = filters.amenities.includes(key);
            const meta = AMENITY_META[key];
            const Icon = meta.icon;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleAmenity(key)}
                className={cn(
                  'flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'border-secondary-300 bg-secondary-50 text-secondary-800'
                    : 'border-primary-900/10 bg-white text-ink/70 hover:border-primary-900/20 hover:bg-primary-50/50',
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={cn('size-4', active ? 'text-secondary-600' : 'text-ink/45')} aria-hidden="true" />
                  {meta.label}
                </span>
                <span
                  className={cn(
                    'grid size-5 place-items-center rounded-md border transition-colors',
                    active ? 'border-secondary-500 bg-secondary-500 text-white' : 'border-primary-900/15 bg-white',
                  )}
                  aria-hidden="true"
                >
                  {active && <Check className="size-3.5" strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <Button
        variant="outline"
        size="sm"
        onClick={onReset}
        disabled={activeCount === 0 && !filters.q}
        leftIcon={<RotateCcw className="size-3.5" aria-hidden="true" />}
        className="w-full"
      >
        Réinitialiser les filtres
      </Button>

      <p className="hidden text-[0.72rem] leading-relaxed text-ink/45 lg:block">
        Seuls les logements validés par notre équipe et actuellement disponibles apparaissent dans
        le catalogue.
      </p>
    </div>
  );
}

/** Rendu accessible du libellé de type (utilisé dans les puces actives). */
export function describeTypeFilter(type: PropertyType | 'all'): string {
  return type === 'all' ? 'Tous les types' : PROPERTY_TYPE_LABELS[type];
}
