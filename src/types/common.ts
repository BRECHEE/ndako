/** Types transverses : pagination, journal d'activité, paramètres, statistiques. */

import type { UserRole } from './user';

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: PaginationMeta;
}

export type ActivityAction =
  | 'property.created'
  | 'property.updated'
  | 'property.submitted'
  | 'property.approved'
  | 'property.rejected'
  | 'property.status_changed'
  | 'visit.created'
  | 'visit.confirmed'
  | 'visit.rescheduled'
  | 'visit.cancelled'
  | 'visit.completed'
  | 'visit.reassigned'
  | 'user.registered'
  | 'user.profile_updated'
  | 'user.suspended'
  | 'user.reactivated'
  | 'agent.created'
  | 'neighborhood.created'
  | 'neighborhood.updated'
  | 'neighborhood.deleted'
  | 'settings.updated';

/** Trace d'une modification importante (qui, quoi, quand, sur quelle entité). */
export interface ActivityLog {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_role: UserRole;
  action: ActivityAction;
  entity_type: 'property' | 'visit' | 'user' | 'neighborhood' | 'settings';
  entity_id: string;
  description: string;
  /** Métadonnées internes (ex. agent_id d'une annonce pour filtrer le journal d'un agent). */
  metadata?: Record<string, string | number | boolean | null>;
  created_at: string;
}

export interface PlatformSettings {
  platform_name: string;
  tagline: string;
  contact_email: string;
  contact_phone: string;
  contact_address: string;
  updated_at: string;
}

/** Point mensuel du tableau de bord (données de démonstration). */
export interface MonthlyActivityPoint {
  month: string; // YYYY-MM
  label: string; // "juil."
  visits: number;
  new_listings: number;
  new_users: number;
}
