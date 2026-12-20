/**
 * Helpers de datation des données de déMONSTRATION.
 * Les dates sont calculées par rapport à "maintenant" pour que la démo reste toujours d'actualité.
 */

import { toDateInputValue } from '@/utils/formatDate';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * HOUR).toISOString();
}

export function daysAgo(days: number, extraHours = 0): string {
  return new Date(Date.now() - days * DAY - extraHours * HOUR).toISOString();
}

export function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * HOUR).toISOString();
}

/** Date locale "YYYY-MM-DD" décalée de `days` jours (négatif = passé). */
export function dateInDays(days: number): string {
  return toDateInputValue(new Date(Date.now() + days * DAY));
}

/** Identifiant simple et lisible pour les données de démonstration. */
export function photo(id: string, url: string): { id: string; url: string } {
  return { id, url };
}
