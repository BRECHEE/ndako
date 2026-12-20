/**
 * Service d'authentification — SIMULATION DE DÉMONSTRATION.
 *
 * ⚠️ Ce mécanisme (comptes fictifs, jeton local non signé, mots de passe en clair
 * dans le stockage du navigateur) ne constitue PAS une sécurité réelle.
 * Il reproduit uniquement les parcours en attendant l'API Laravel
 * (Sanctum / JWT) : POST /auth/login, /auth/register, /auth/logout, GET /auth/me…
 */

import { isValidEmail, normalizePhone, isValidCongoPhone, formatPhoneDisplay } from '@/utils/validators';
import type {
  AuthSession,
  ChangePasswordPayload,
  DemoAccount,
  LoginCredentials,
  ProfileUpdatePayload,
  RegisterPayload,
  User,
} from '@/types/user';
import { apiClient, USE_MOCK_API } from './apiClient';
import {
  clone,
  mutateDb,
  nowIso,
  padNumber,
  readDb,
  recordActivity,
  simulateLatency,
  toPublicUser,
} from '@/services/mock/mockDatabase';
import { localStorageService, STORAGE_KEYS } from '@/services/storage/localStorageService';

interface StoredSession {
  token: string;
  user_id: string;
}

function createSession(user: User): AuthSession {
  const token = `demo.${user.id}.${Date.now().toString(36)}`;
  const stored: StoredSession = { token, user_id: user.id };
  localStorageService.set(STORAGE_KEYS.session, stored);
  return { user, token };
}

function readStoredSession(): StoredSession | null {
  return localStorageService.get<StoredSession>(STORAGE_KEYS.session);
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    if (!USE_MOCK_API) {
      return apiClient.post<AuthSession>('/auth/login', credentials);
    }
    await simulateLatency(260, 460);
    const email = credentials.email.trim().toLowerCase();
    const account = readDb().users.find((item) => item.email.toLowerCase() === email);
    if (!account || account.password !== credentials.password) {
      throw new Error('Adresse e-mail ou mot de passe incorrect.');
    }
    if (!account.is_active) {
      throw new Error('Ce compte a été suspendu. Contactez l’équipe Ndako pour plus d’informations.');
    }
    return createSession(toPublicUser(account));
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    if (!USE_MOCK_API) {
      return apiClient.post<AuthSession>('/auth/register', payload);
    }
    await simulateLatency(320, 520);
    return mutateDb((database) => {
      const email = payload.email.trim().toLowerCase();
      if (database.users.some((item) => item.email.toLowerCase() === email)) {
        throw new Error('Un compte existe déjà avec cette adresse e-mail.');
      }
      if (payload.password.length < 8) {
        throw new Error('Le mot de passe doit contenir au moins 8 caractères.');
      }
      if (!isValidCongoPhone(payload.phone)) {
        throw new Error('Numéro de téléphone invalide.');
      }

      const numericId = database.counters.user;
      database.counters.user += 1;
      const account: DemoAccount = {
        id: `usr_${padNumber(numericId)}`,
        first_name: payload.first_name.trim(),
        last_name: payload.last_name.trim(),
        email,
        phone: formatPhoneDisplay(normalizePhone(payload.phone)),
        role: 'user',
        is_active: true,
        created_at: nowIso(),
        password: payload.password,
      };
      database.users.push(account);

      recordActivity(database, {
        actor_id: account.id,
        actor_name: `${account.first_name} ${account.last_name}`,
        actor_role: 'user',
        action: 'user.registered',
        entity_type: 'user',
        entity_id: account.id,
        description: `${account.first_name} ${account.last_name} a créé un compte locataire.`,
      });

      return createSession(toPublicUser(account));
    });
  },

  /** Retourne l'utilisateur de la session courante (ou null si déconnecté / suspendu). */
  async me(): Promise<User | null> {
    if (!USE_MOCK_API) {
      if (!readStoredSession()) return null;
      try {
        return await apiClient.get<User>('/auth/me');
      } catch {
        localStorageService.remove(STORAGE_KEYS.session);
        return null;
      }
    }
    await simulateLatency(80, 160);
    const session = readStoredSession();
    if (!session) return null;
    const account = readDb().users.find((item) => item.id === session.user_id);
    if (!account || !account.is_active) {
      localStorageService.remove(STORAGE_KEYS.session);
      return null;
    }
    return toPublicUser(account);
  },

  async logout(): Promise<void> {
    if (!USE_MOCK_API) {
      try {
        await apiClient.post('/auth/logout');
      } catch {
        // La déconnexion locale reste prioritaire.
      }
    }
    localStorageService.remove(STORAGE_KEYS.session);
  },

  /** Simule l'envoi d'un lien de réinitialisation (aucun e-mail réel n'est envoyé). */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (!USE_MOCK_API) {
      return apiClient.post<{ message: string }>('/auth/forgot-password', { email });
    }
    await simulateLatency(300, 480);
    if (!isValidEmail(email)) {
      throw new Error('Adresse e-mail invalide.');
    }
    return {
      message:
        'Si un compte est associé à cette adresse, un lien de réinitialisation a été généré. Dans cette démonstration, aucun e-mail n’est réellement envoyé.',
    };
  },

  /** Met à jour le profil de l'utilisateur connecté (nom, téléphone, bio). */
  async updateProfile(userId: string, payload: ProfileUpdatePayload): Promise<User> {
    if (!USE_MOCK_API) {
      return apiClient.put<User>('/auth/profile', payload);
    }
    await simulateLatency(260, 420);
    return mutateDb((database) => {
      const account = database.users.find((item) => item.id === userId);
      if (!account) throw new Error('Compte introuvable.');
      if (payload.first_name.trim().length < 2 || payload.last_name.trim().length < 2) {
        throw new Error('Le prénom et le nom doivent contenir au moins 2 caractères.');
      }
      if (!isValidCongoPhone(payload.phone)) {
        throw new Error('Numéro de téléphone invalide.');
      }
      account.first_name = payload.first_name.trim();
      account.last_name = payload.last_name.trim();
      account.phone = formatPhoneDisplay(normalizePhone(payload.phone));
      if (payload.bio !== undefined) account.bio = payload.bio.trim() || undefined;

      recordActivity(database, {
        actor_id: account.id,
        actor_name: `${account.first_name} ${account.last_name}`,
        actor_role: account.role,
        action: 'user.profile_updated',
        entity_type: 'user',
        entity_id: account.id,
        description: `${account.first_name} ${account.last_name} a mis à jour ses informations personnelles.`,
      });

      return toPublicUser(account);
    });
  },

  async changePassword(userId: string, payload: ChangePasswordPayload): Promise<void> {
    if (!USE_MOCK_API) {
      await apiClient.post('/auth/change-password', payload);
      return;
    }
    await simulateLatency(260, 420);
    mutateDb((database) => {
      const account = database.users.find((item) => item.id === userId);
      if (!account) throw new Error('Compte introuvable.');
      if (account.password !== payload.current_password) {
        throw new Error('Le mot de passe actuel est incorrect.');
      }
      if (payload.new_password.length < 8) {
        throw new Error('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      }
      if (payload.new_password === payload.current_password) {
        throw new Error('Le nouveau mot de passe doit être différent de l’ancien.');
      }
      account.password = payload.new_password;
      recordActivity(database, {
        actor_id: account.id,
        actor_name: `${account.first_name} ${account.last_name}`,
        actor_role: account.role,
        action: 'user.profile_updated',
        entity_type: 'user',
        entity_id: account.id,
        description: `${account.first_name} ${account.last_name} a modifié son mot de passe.`,
      });
    });
  },
};

/** Utilitaire interne : retrouve un compte complet (avec mot de passe) — usage démo uniquement. */
export function getDemoAccountForTests(userId: string): DemoAccount | undefined {
  return clone(readDb().users.find((item) => item.id === userId));
}
