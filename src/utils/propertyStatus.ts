import type { ManagementStatusGroup, Property } from '@/types/property';

/** Une annonce est publiquement visible si elle est validée ET disponible. */
export function isPubliclyVisible(
  property: Pick<Property, 'availability_status' | 'verification_status'>,
): boolean {
  return property.availability_status === 'available' && property.verification_status === 'approved';
}

/** Regroupement lisible d'une annonce pour les onglets de gestion (agent / admin). */
export function getManagementStatusGroup(
  property: Pick<Property, 'availability_status' | 'verification_status'>,
): Exclude<ManagementStatusGroup, 'all'> {
  if (property.verification_status === 'rejected') return 'rejected';
  if (property.availability_status === 'draft') return 'draft';
  return property.availability_status;
}

export function matchesStatusGroup(
  property: Pick<Property, 'availability_status' | 'verification_status'>,
  group: ManagementStatusGroup,
): boolean {
  if (group === 'all') return true;
  return getManagementStatusGroup(property) === group;
}
