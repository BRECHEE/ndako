/** Module visites — demandes de visite organisées par les agents Ndako. */

import type { AvailabilityStatus, PropertyType, PublicProperty } from './property';
import type { User } from './user';

export type VisitStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';

export interface Visit {
  id: string;
  reference: string;
  user_id: string;
  property_id: string;
  preferred_date: string; // YYYY-MM-DD
  preferred_time: string; // HH:mm
  contact_phone: string;
  message: string | null;
  status: VisitStatus;
  agent_id: string;
  agent_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface VisitInput {
  property_id: string;
  preferred_date: string;
  preferred_time: string;
  contact_phone: string;
  message?: string;
}

/** Statut cible + métadonnées optionnelles lors d'une mise à jour de visite. */
export interface VisitStatusUpdate {
  status: VisitStatus;
  agent_note?: string;
  preferred_date?: string;
  preferred_time?: string;
}

export interface VisitPropertySummary {
  id: string;
  title: string;
  cover_url: string | null;
  monthly_price: number;
  property_type: PropertyType;
  neighborhood_name: string;
  availability_status: AvailabilityStatus;
  is_public: boolean;
}

/** Visite enrichie des relations utiles à l'affichage (équivalent des "with" Laravel). */
export interface VisitDetails extends Visit {
  property: VisitPropertySummary;
  user: User;
  agent: User;
}

export interface VisitFilters {
  status?: VisitStatus | 'all';
  user_id?: string;
  agent_id?: string;
  property_id?: string;
  search?: string;
}

export const VISIT_STATUSES: VisitStatus[] = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'rescheduled',
];

/** Créneaux de visite proposés par la plateforme. */
export const VISIT_TIME_SLOTS: { value: string; label: string }[] = [
  { value: '08:00', label: '08h00 – 09h00' },
  { value: '09:00', label: '09h00 – 10h00' },
  { value: '10:00', label: '10h00 – 11h00' },
  { value: '11:00', label: '11h00 – 12h00' },
  { value: '14:00', label: '14h00 – 15h00' },
  { value: '15:00', label: '15h00 – 16h00' },
  { value: '16:00', label: '16h00 – 17h00' },
];

export type { PublicProperty };
