/**
 * Accès centralisé et sécurisé au localStorage du navigateur.
 * Toutes les clés sont préfixées pour éviter les collisions.
 *
 * ⚠️ Démonstration : ces données vivent uniquement dans le navigateur.
 * En production, sessions et données métier seront gérées par l'API Laravel.
 */

const PREFIX = 'ndako:';

export const STORAGE_KEYS = {
  session: 'auth.session',
  demoDatabase: 'demo.database.v1',
} as const;

export const localStorageService = {
  get<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Quota dépassé ou navigation privée : la démo continue en mémoire.
    }
  },

  remove(key: string): void {
    try {
      window.localStorage.removeItem(PREFIX + key);
    } catch {
      // Ignoré volontairement.
    }
  },

  /** Supprime toutes les clés de l'application (réinitialisation de la démo). */
  clearNamespace(): void {
    try {
      const keys: string[] = [];
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const key = window.localStorage.key(index);
        if (key?.startsWith(PREFIX)) keys.push(key);
      }
      keys.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignoré volontairement.
    }
  },
};
