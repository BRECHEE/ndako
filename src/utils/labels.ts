/** Libellés métier centralisés (français) pour les statuts, types et rôles. */

import type {
  AvailabilityStatus,
  GeneralCondition,
  ManagementStatusGroup,
  PropertyType,
  VerificationStatus,
} from '@/types/property';
import type { UserRole } from '@/types/user';
import type { VisitStatus } from '@/types/visit';

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  chambre: 'Chambre',
  studio: 'Studio',
  appartement: 'Appartement',
  maison: 'Maison',
  villa: 'Villa',
};

export const PROPERTY_TYPE_PLURALS: Record<PropertyType, string> = {
  chambre: 'Chambres',
  studio: 'Studios',
  appartement: 'Appartements',
  maison: 'Maisons',
  villa: 'Villas',
};

export const PROPERTY_TYPE_DESCRIPTIONS: Record<PropertyType, string> = {
  chambre: 'Une pièce indépendante, idéale pour un budget maîtrisé.',
  studio: 'Un espace compact et fonctionnel, prêt à vivre.',
  appartement: 'Plusieurs pièces en immeuble, confort urbain.',
  maison: 'De l’espace, une cour ou un jardin, pour la famille.',
  villa: 'Prestations haut de gamme et grandes surfaces.',
};

export const CONDITION_LABELS: Record<GeneralCondition, string> = {
  new: 'Neuf',
  good: 'Bon état',
  fair: 'État moyen',
  to_renovate: 'À rénover',
};

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  draft: 'Brouillon',
  pending: 'En attente',
  available: 'Publiée',
  unavailable: 'Indisponible',
  rented: 'Loué',
  archived: 'Archivée',
};

export const VERIFICATION_LABELS: Record<VerificationStatus, string> = {
  unverified: 'Non vérifiée',
  pending: 'En attente de validation',
  approved: 'Validée',
  rejected: 'Rejetée',
};

export const MANAGEMENT_STATUS_LABELS: Record<ManagementStatusGroup, string> = {
  all: 'Tous les statuts',
  draft: 'Brouillons',
  rejected: 'Rejetées',
  pending: 'En attente',
  available: 'Publiées',
  unavailable: 'Indisponibles',
  rented: 'Louées',
  archived: 'Archivées',
};

export const VISIT_STATUS_LABELS: Record<VisitStatus, string> = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  completed: 'Effectuée',
  cancelled: 'Annulée',
  rescheduled: 'Reportée',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  user: 'Locataire',
  agent: 'Agent',
  admin: 'Administrateur',
};

export const ROLE_HOME: Record<UserRole, string> = {
  user: '/account',
  agent: '/agent',
  admin: '/admin',
};

export const FINAL_VISIT_STATUSES: VisitStatus[] = ['completed', 'cancelled'];

export function isActiveVisitStatus(status: VisitStatus): boolean {
  return status === 'pending' || status === 'confirmed' || status === 'rescheduled';
}

/** Statuts de logement qu'un agent peut basculer manuellement (hors validation admin). */
export const AGENT_SWITCHABLE_STATUSES: AvailabilityStatus[] = [
  'available',
  'unavailable',
  'rented',
  'archived',
];

/** Seuils de budget proposés dans les filtres (FCFA / mois). */
export const BUDGET_OPTIONS: { value: number; label: string }[] = [
  { value: 50000, label: '50 000 FCFA' },
  { value: 100000, label: '100 000 FCFA' },
  { value: 150000, label: '150 000 FCFA' },
  { value: 200000, label: '200 000 FCFA' },
  { value: 300000, label: '300 000 FCFA' },
  { value: 500000, label: '500 000 FCFA' },
  { value: 750000, label: '750 000 FCFA' },
  { value: 1000000, label: '1 000 000 FCFA' },
  { value: 1500000, label: '1 500 000 FCFA' },
];

export const BEDROOM_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: '1+' },
  { value: 2, label: '2+' },
  { value: 3, label: '3+' },
  { value: 4, label: '4+' },
  { value: 5, label: '5+' },
];
