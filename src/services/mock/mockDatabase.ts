/**
 * « Backend » simulé de la démonstration.
 *
 * Il reproduit le comportement attendu de l'API Laravel/MySQL (règles métier,
 * journal d'activité, persistance) en s'appuyant sur les données fictives de /data
 * et sur le localStorage du navigateur. Rien ici n'est une vraie sécurité.
 */

import {
  defaultSettings,
  demoAccounts,
  demoActivity,
  demoNeighborhoods,
  demoProperties,
  demoVisits,
} from '@/data';
import { localStorageService, STORAGE_KEYS } from '@/services/storage/localStorageService';
import type { ActivityLog, PlatformSettings } from '@/types/common';
import type { Neighborhood } from '@/types/neighborhood';
import type { Property } from '@/types/property';
import type { DemoAccount, User } from '@/types/user';
import type { Visit } from '@/types/visit';

export const DEMO_DB_VERSION = 3;

export interface DemoDatabase {
  version: number;
  properties: Property[];
  neighborhoods: Neighborhood[];
  users: DemoAccount[];
  visits: Visit[];
  /** Favoris par identifiant de compte : { usr_001: ['prop_004', ...] }. */
  favorites: Record<string, string[]>;
  activity: ActivityLog[];
  settings: PlatformSettings;
  counters: {
    property: number;
    visit: number;
    neighborhood: number;
    user: number;
    agent: number;
    activity: number;
  };
}

function createSeedDatabase(): DemoDatabase {
  return {
    version: DEMO_DB_VERSION,
    properties: structuredClone(demoProperties),
    neighborhoods: structuredClone(demoNeighborhoods),
    users: structuredClone(demoAccounts),
    visits: structuredClone(demoVisits),
    favorites: {
      usr_001: ['prop_004', 'prop_008', 'prop_013'],
      usr_002: ['prop_007', 'prop_010'],
      usr_003: ['prop_006', 'prop_019'],
      usr_004: ['prop_012'],
      usr_005: [],
    },
    activity: structuredClone(demoActivity),
    settings: structuredClone(defaultSettings),
    counters: {
      property: 22,
      visit: 11,
      neighborhood: 11,
      user: 6,
      agent: 4,
      activity: demoActivity.length + 1,
    },
  };
}

let cache: DemoDatabase | null = null;

function persist(database: DemoDatabase): void {
  localStorageService.set(STORAGE_KEYS.demoDatabase, database);
}

function loadDatabase(): DemoDatabase {
  if (cache) return cache;
  const stored = localStorageService.get<DemoDatabase>(STORAGE_KEYS.demoDatabase);
  if (stored && stored.version === DEMO_DB_VERSION) {
    cache = stored;
    return cache;
  }
  cache = createSeedDatabase();
  persist(cache);
  return cache;
}

/** Lecture seule de la base de démonstration (données vivantes en mémoire). */
export function readDb(): DemoDatabase {
  return loadDatabase();
}

/** Applique une mutation puis persiste la base dans le localStorage. */
export function mutateDb<T>(mutator: (database: DemoDatabase) => T): T {
  const database = loadDatabase();
  const result = mutator(database);
  persist(database);
  return result;
}

/** Réinitialise intégralement les données de démonstration. */
export function resetDemoDatabase(): void {
  cache = createSeedDatabase();
  persist(cache);
}

/** Petite latence réseau simulée pour rendre les états de chargement réalistes. */
export function simulateLatency(minMs = 160, maxMs = 340): Promise<void> {
  const ms = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function clone<T>(value: T): T {
  return structuredClone(value);
}

export function padNumber(value: number, length = 3): string {
  return String(value).padStart(length, '0');
}

type NewActivity = Omit<ActivityLog, 'id' | 'created_at'> & { created_at?: string };

/** Ajoute une entrée en tête du journal d'activité (traçabilité des décisions). */
export function recordActivity(database: DemoDatabase, entry: NewActivity): ActivityLog {
  const id = `act_${padNumber(database.counters.activity)}`;
  database.counters.activity += 1;
  const log: ActivityLog = {
    ...entry,
    id,
    created_at: entry.created_at ?? nowIso(),
  };
  database.activity.unshift(log);
  // Le journal de démonstration reste borné pour ne pas saturer le localStorage.
  if (database.activity.length > 200) database.activity.length = 200;
  return log;
}

/** Retire le mot de passe d'un compte avant de renvoyer l'utilisateur à l'UI. */
export function toPublicUser(account: DemoAccount): User {
  const user: User = {
    id: account.id,
    first_name: account.first_name,
    last_name: account.last_name,
    email: account.email,
    phone: account.phone,
    role: account.role,
    is_active: account.is_active,
    created_at: account.created_at,
  };
  if (account.agency_name !== undefined) user.agency_name = account.agency_name;
  if (account.bio !== undefined) user.bio = account.bio;
  return user;
}

/** Normalise une chaîne pour la recherche (minuscules, sans accents). */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}
