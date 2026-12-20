/** Sérialisation / désérialisation des filtres du catalogue dans l'URL. */

import {
  PROPERTY_TYPES,
  type PropertySort,
  type PropertyType,
  type PublicPropertyFilters,
} from '@/types/property';

export type AmenityKey = 'water' | 'electricity' | 'parking';

export const AMENITY_LABELS: Record<AmenityKey, string> = {
  water: 'Eau courante',
  electricity: 'Électricité',
  parking: 'Parking',
};

export const ALL_AMENITIES: AmenityKey[] = ['water', 'electricity', 'parking'];

export const PROPERTY_SORT_LABELS: Record<PropertySort, string> = {
  newest: 'Plus récents',
  price_asc: 'Prix croissant',
  price_desc: 'Prix décroissant',
  surface_desc: 'Surface (grande d’abord)',
};

const SORTS: PropertySort[] = ['newest', 'price_asc', 'price_desc', 'surface_desc'];

export const PUBLIC_PER_PAGE = 9;

export interface PropertyFilterState {
  q: string;
  type: PropertyType | 'all';
  neighborhood: string;
  min_price: number | null;
  max_price: number | null;
  bedrooms: number | null;
  amenities: AmenityKey[];
  sort: PropertySort;
  page: number;
}

export const DEFAULT_PROPERTY_FILTERS: PropertyFilterState = {
  q: '',
  type: 'all',
  neighborhood: 'all',
  min_price: null,
  max_price: null,
  bedrooms: null,
  amenities: [],
  sort: 'newest',
  page: 1,
};

function toPositiveInt(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** Lit les filtres depuis les query params (valeurs invalides ignorées). */
export function parsePropertyFilters(params: URLSearchParams): PropertyFilterState {
  const typeParam = params.get('type');
  const sortParam = params.get('sort');
  const amenitiesParam = params.get('amenities');

  return {
    q: (params.get('q') ?? '').slice(0, 80),
    type: PROPERTY_TYPES.includes(typeParam as PropertyType)
      ? (typeParam as PropertyType)
      : 'all',
    neighborhood: params.get('neighborhood') || 'all',
    min_price: toPositiveInt(params.get('min_price')),
    max_price: toPositiveInt(params.get('max_price')),
    bedrooms: toPositiveInt(params.get('bedrooms')),
    amenities: (amenitiesParam ?? '')
      .split(',')
      .filter((item): item is AmenityKey =>
        (ALL_AMENITIES as string[]).includes(item.trim()),
      ),
    sort: SORTS.includes(sortParam as PropertySort) ? (sortParam as PropertySort) : 'newest',
    page: toPositiveInt(params.get('page')) ?? 1,
  };
}

/** Convertit l'état des filtres en query params (en omettant les valeurs par défaut). */
export function serializePropertyFilters(state: PropertyFilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (state.q.trim()) params.set('q', state.q.trim());
  if (state.type !== 'all') params.set('type', state.type);
  if (state.neighborhood !== 'all') params.set('neighborhood', state.neighborhood);
  if (state.min_price) params.set('min_price', String(state.min_price));
  if (state.max_price) params.set('max_price', String(state.max_price));
  if (state.bedrooms) params.set('bedrooms', String(state.bedrooms));
  if (state.amenities.length > 0) params.set('amenities', state.amenities.join(','));
  if (state.sort !== 'newest') params.set('sort', state.sort);
  if (state.page > 1) params.set('page', String(state.page));
  return params;
}

/** Traduit l'état des filtres vers les paramètres attendus par le service (API). */
export function toServiceFilters(state: PropertyFilterState): PublicPropertyFilters {
  return {
    q: state.q.trim() || undefined,
    type: state.type,
    neighborhood: state.neighborhood,
    min_price: state.min_price,
    max_price: state.max_price,
    bedrooms: state.bedrooms,
    water: state.amenities.includes('water') || undefined,
    electricity: state.amenities.includes('electricity') || undefined,
    parking: state.amenities.includes('parking') || undefined,
    sort: state.sort,
    page: state.page,
    per_page: PUBLIC_PER_PAGE,
  };
}

/** Nombre de filtres actifs (hors recherche et tri) — utilisé sur le bouton "Filtres" mobile. */
export function countActiveFilters(state: PropertyFilterState): number {
  let count = 0;
  if (state.type !== 'all') count += 1;
  if (state.neighborhood !== 'all') count += 1;
  if (state.min_price) count += 1;
  if (state.max_price) count += 1;
  if (state.bedrooms) count += 1;
  count += state.amenities.length;
  return count;
}
