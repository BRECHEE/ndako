/** Module utilisateurs, rôles et session (démonstration). */

export type UserRole = 'user' | 'agent' | 'admin';

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  role: UserRole;
  is_active: boolean;
  agency_name?: string;
  bio?: string;
  created_at: string;
}

/** Compte de démonstration complet, avec mot de passe fictif (jamais exposé hors démo). */
export interface DemoAccount extends User {
  password: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  password: string;
}

export interface ProfileUpdatePayload {
  first_name: string;
  last_name: string;
  phone: string;
  bio?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface AgentInput {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  agency_name: string;
  bio?: string;
}

export interface FavoritePropertyView {
  property: import('./property').PublicProperty;
  is_available: boolean;
}

export const USER_ROLES: UserRole[] = ['user', 'agent', 'admin'];
