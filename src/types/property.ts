/**
 * Module immobilier — types partagés (alignés sur la future API Laravel/MySQL).
 * Les noms de champs reprennent volontairement la convention snake_case de l'API.
 */

export type PropertyType = 'chambre' | 'studio' | 'appartement' | 'maison' | 'villa';

export type AvailabilityStatus =
  | 'draft'
  | 'pending'
  | 'available'
  | 'unavailable'
  | 'rented'
  | 'archived';

export type VerificationStatus = 'unverified' | 'pending' | 'approved' | 'rejected';

export type GeneralCondition = 'new' | 'good' | 'fair' | 'to_renovate';

export type PropertySort = 'newest' | 'price_asc' | 'price_desc' | 'surface_desc';

export interface PropertyPhoto {
  id: string;
  url: string;
}

/** Données propriétaire strictement privées : jamais exposées au public. */
export interface OwnerPrivateInfo {
  full_name: string;
  phone: string;
}

export interface Property {
  id: string;
  reference: string;
  title: string;
  description: string;
  monthly_price: number;
  property_type: PropertyType;
  neighborhood_id: string;
  bedrooms: number;
  bathrooms: number;
  living_rooms: number;
  surface_area: number;
  water_available: boolean;
  electricity_available: boolean;
  parking_available: boolean;
  general_condition: GeneralCondition;
  availability_status: AvailabilityStatus;
  verification_status: VerificationStatus;
  agent_id: string;
  created_at: string;
  updated_at: string;
  last_verified_at: string | null;
  published_at: string | null;
  verified_by: string | null;
  rejection_reason: string | null;
  photos: PropertyPhoto[];
  /** Données privées — retirées par `toPublicProperty` avant tout usage public. */
  owner: OwnerPrivateInfo;
}

/**
 * Projection publique d'une annonce : ni données propriétaire,
 * ni métadonnées internes de modération.
 */
export type PublicProperty = Omit<Property, 'owner' | 'rejection_reason' | 'verified_by'>;

/** Filtres du catalogue public (les noms correspondent aux query params d'URL). */
export interface PublicPropertyFilters {
  q?: string;
  type?: PropertyType | 'all';
  neighborhood?: string;
  min_price?: number | null;
  max_price?: number | null;
  bedrooms?: number | null;
  water?: boolean;
  electricity?: boolean;
  parking?: boolean;
  sort?: PropertySort;
  page?: number;
  per_page?: number;
}

/** Regroupement de statuts utilisé dans les espaces agent / admin. */
export type ManagementStatusGroup =
  | 'all'
  | 'draft'
  | 'rejected'
  | 'pending'
  | 'available'
  | 'unavailable'
  | 'rented'
  | 'archived';

export interface ManagementPropertyFilters {
  q?: string;
  status?: ManagementStatusGroup;
  agent_id?: string;
  neighborhood_id?: string;
  verification_status?: VerificationStatus | 'all';
  sort?: 'newest' | 'updated' | 'oldest_submitted';
}

/** Données saisies par un agent pour créer ou modifier une annonce. */
export interface PropertyInput {
  title: string;
  description: string;
  monthly_price: number;
  property_type: PropertyType;
  neighborhood_id: string;
  bedrooms: number;
  bathrooms: number;
  living_rooms: number;
  surface_area: number;
  water_available: boolean;
  electricity_available: boolean;
  parking_available: boolean;
  general_condition: GeneralCondition;
  photos: PropertyPhoto[];
  owner: OwnerPrivateInfo;
}

export const PROPERTY_TYPES: PropertyType[] = [
  'chambre',
  'studio',
  'appartement',
  'maison',
  'villa',
];

export const AVAILABILITY_STATUSES: AvailabilityStatus[] = [
  'draft',
  'pending',
  'available',
  'unavailable',
  'rented',
  'archived',
];

export const VERIFICATION_STATUSES: VerificationStatus[] = [
  'unverified',
  'pending',
  'approved',
  'rejected',
];

export const GENERAL_CONDITIONS: GeneralCondition[] = ['new', 'good', 'fair', 'to_renovate'];

export const MANAGEMENT_STATUS_GROUPS: ManagementStatusGroup[] = [
  'all',
  'draft',
  'rejected',
  'pending',
  'available',
  'unavailable',
  'rented',
  'archived',
];
