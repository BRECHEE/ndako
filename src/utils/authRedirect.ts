import { ROLE_HOME } from './labels';
import type { User } from '@/types/user';

const PUBLIC_PREFIXES = ['/properties', '/neighborhoods', '/about', '/contact'];

/** N'accepte qu'un chemin interne sûr (pas d'URL externe ni de double slash). */
export function getSafeRedirectPath(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  return raw;
}

/**
 * Détermine la destination après connexion :
 * - un chemin public mémorisé (fiche logement, etc.) est respecté ;
 * - un chemin privé n'est conservé que s'il correspond au rôle de l'utilisateur ;
 * - sinon, redirection vers l'espace d'accueil du rôle.
 */
export function getPostAuthRedirect(user: User, rawFrom: unknown): string {
  const home = ROLE_HOME[user.role];
  const from = getSafeRedirectPath(rawFrom);
  if (!from) return home;
  const path = from.split(/[?#]/)[0];

  if (PUBLIC_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))) {
    return from;
  }
  if (path === home || path.startsWith(`${home}/`)) {
    return from;
  }
  return home;
}
