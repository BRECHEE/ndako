/**
 * Service utilisateurs : comptes, agents, statuts et favoris.
 *
 * Endpoints REST prévus (Laravel) :
 *   GET    /users (admin)                 POST   /users/agents (admin)
 *   PATCH  /users/{id}/status (admin)     GET    /favorites
 *   POST   /favorites/{propertyId}        DELETE /favorites/{propertyId}
 */

import { DEMO_PASSWORD } from '@/data';
import { formatPhoneDisplay, isValidCongoPhone, normalizePhone, isValidEmail } from '@/utils/validators';
import { isPubliclyVisible } from '@/utils/propertyStatus';
import type {
  AgentInput,
  FavoritePropertyView,
  User,
  UserRole,
} from '@/types/user';
import { apiClient, USE_MOCK_API } from './apiClient';
import { toPublicProperty } from './propertyService';
import {
  clone,
  mutateDb,
  normalizeText,
  nowIso,
  padNumber,
  readDb,
  recordActivity,
  simulateLatency,
  toPublicUser,
} from '@/services/mock/mockDatabase';

export interface UserListFilters {
  role?: UserRole;
  search?: string;
}

export const userService = {
  /** Liste des comptes (sans mot de passe), filtrable par rôle et recherche. */
  async list(filters: UserListFilters = {}): Promise<User[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<User[]>('/users', { params: { ...filters } });
    }
    await simulateLatency();
    const database = readDb();
    let accounts = database.users.filter((item) => item.role !== 'admin');
    if (filters.role) accounts = accounts.filter((item) => item.role === filters.role);
    if (filters.search?.trim()) {
      const needle = normalizeText(filters.search.trim());
      accounts = accounts.filter((item) =>
        normalizeText(
          [item.first_name, item.last_name, item.email, item.phone, item.agency_name ?? ''].join(' '),
        ).includes(needle),
      );
    }
    accounts.sort((a, b) => {
      if (filters.role === 'agent') return a.first_name.localeCompare(b.first_name);
      return b.created_at.localeCompare(a.created_at);
    });
    return accounts.map(toPublicUser);
  },

  async getById(id: string): Promise<User | null> {
    if (!USE_MOCK_API) {
      return apiClient.get<User>(`/users/${encodeURIComponent(id)}`);
    }
    await simulateLatency(120, 240);
    const account = readDb().users.find((item) => item.id === id);
    return account ? toPublicUser(account) : null;
  },

  /** Crée un compte agent (réservé aux administrateurs). */
  async createAgent(actor: User, input: AgentInput): Promise<User> {
    if (!USE_MOCK_API) {
      return apiClient.post<User>('/users/agents', input);
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut créer un compte agent.');
      }
      const email = input.email.trim().toLowerCase();
      if (!isValidEmail(email)) throw new Error('Adresse e-mail invalide.');
      if (database.users.some((item) => item.email.toLowerCase() === email)) {
        throw new Error('Un compte existe déjà avec cette adresse e-mail.');
      }
      if (!isValidCongoPhone(input.phone)) throw new Error('Numéro de téléphone invalide.');

      const numericId = database.counters.agent;
      database.counters.agent += 1;
      const account = {
        id: `agt_${padNumber(numericId)}`,
        first_name: input.first_name.trim(),
        last_name: input.last_name.trim(),
        email,
        phone: formatPhoneDisplay(normalizePhone(input.phone)),
        role: 'agent' as const,
        is_active: true,
        agency_name: input.agency_name.trim(),
        bio: input.bio?.trim() || undefined,
        created_at: nowIso(),
        password: DEMO_PASSWORD,
      };
      database.users.push(account);

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'agent.created',
        entity_type: 'user',
        entity_id: account.id,
        description: `${actor.first_name} ${actor.last_name} a créé le compte agent de ${account.first_name} ${account.last_name} (${account.agency_name}).`,
        metadata: { email: account.email },
      });

      return toPublicUser(account);
    });
  },

  /** Active ou suspend un compte utilisateur / agent. */
  async setActive(actor: User, userId: string, isActive: boolean): Promise<User> {
    if (!USE_MOCK_API) {
      return apiClient.patch<User>(`/users/${encodeURIComponent(userId)}/status`, {
        is_active: isActive,
      });
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut gérer les comptes.');
      }
      const account = database.users.find((item) => item.id === userId);
      if (!account) throw new Error('Compte introuvable.');
      if (account.role === 'admin') {
        throw new Error('Le compte administrateur ne peut pas être suspendu.');
      }
      if (account.id === actor.id) {
        throw new Error('Vous ne pouvez pas modifier le statut de votre propre compte.');
      }
      if (account.is_active === isActive) {
        return toPublicUser(account);
      }
      account.is_active = isActive;

      const fullName = `${account.first_name} ${account.last_name}`;
      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: isActive ? 'user.reactivated' : 'user.suspended',
        entity_type: 'user',
        entity_id: account.id,
        description: isActive
          ? `${actor.first_name} ${actor.last_name} a réactivé le compte de ${fullName} (${account.email}).`
          : `${actor.first_name} ${actor.last_name} a suspendu le compte de ${fullName} (${account.email}).`,
        metadata: { role: account.role },
      });

      return toPublicUser(account);
    });
  },

  /* ------------------------------------------------------------------ */
  /* Favoris — toujours rattachés à un compte utilisateur                 */
  /* ------------------------------------------------------------------ */

  async getFavoriteIds(userId: string): Promise<string[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<string[]>('/favorites/ids');
    }
    await simulateLatency(100, 200);
    return [...(readDb().favorites[userId] ?? [])];
  },

  /** Ajoute ou retire un logement des favoris du compte. */
  async toggleFavorite(userId: string, propertyId: string): Promise<{ favorited: boolean }> {
    if (!USE_MOCK_API) {
      return apiClient.post<{ favorited: boolean }>(
        `/favorites/${encodeURIComponent(propertyId)}/toggle`,
      );
    }
    await simulateLatency(120, 240);
    return mutateDb((database) => {
      const account = database.users.find((item) => item.id === userId);
      if (!account || account.role !== 'user' || !account.is_active) {
        throw new Error('Seul un compte locataire actif peut gérer des favoris.');
      }
      const property = database.properties.find((item) => item.id === propertyId);
      if (!property) throw new Error('Logement introuvable.');

      const current = database.favorites[userId] ?? [];
      const alreadyFavorite = current.includes(propertyId);
      if (alreadyFavorite) {
        database.favorites[userId] = current.filter((id) => id !== propertyId);
        return { favorited: false };
      }
      if (!isPubliclyVisible(property)) {
        throw new Error("Ce logement n'est plus disponible : il ne peut pas être ajouté aux favoris.");
      }
      database.favorites[userId] = [...current, propertyId];
      return { favorited: true };
    });
  },

  /** Favoris d'un compte avec leur disponibilité actuelle (les logements loués restent visibles comme « indisponibles »). */
  async listFavoriteProperties(userId: string): Promise<FavoritePropertyView[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<FavoritePropertyView[]>('/favorites');
    }
    await simulateLatency();
    const database = readDb();
    const ids = [...(database.favorites[userId] ?? [])].reverse();
    const views: FavoritePropertyView[] = [];
    ids.forEach((id) => {
      const property = database.properties.find((item) => item.id === id);
      if (!property) return;
      views.push({
        property: toPublicProperty(property),
        is_available: isPubliclyVisible(property),
      });
    });
    return views;
  },
};

/** Exposé pour les hooks : identifiants de favoris sans latence (utilisé après mutation). */
export function peekFavoriteIds(userId: string): string[] {
  return clone(readDb().favorites[userId] ?? []);
}
