/**
 * DONNÉES DE DÉMONSTRATION — tendance agrégée sur les 6 derniers mois.
 * Ces chiffres alimentent les graphiques des tableaux de bord ; ils ne sont pas
 * dérivés des 21 annonces fictives et seront remplacés par les statistiques de l'API.
 */

import type { MonthlyActivityPoint } from '@/types/common';

const VISITS_TREND = [24, 31, 28, 42, 47, 56];
const LISTINGS_TREND = [6, 8, 7, 11, 12, 14];
const USERS_TREND = [9, 11, 10, 15, 18, 22];

function buildMonthlyActivity(): MonthlyActivityPoint[] {
  const now = new Date();
  return VISITS_TREND.map((visits, index) => {
    const offset = VISITS_TREND.length - 1 - index;
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const label = new Intl.DateTimeFormat('fr-FR', { month: 'short' })
      .format(date)
      .replace('.', '');
    return {
      month: key,
      label,
      visits,
      new_listings: LISTINGS_TREND[index],
      new_users: USERS_TREND[index],
    };
  });
}

/** Tendance mensuelle (visites, nouvelles annonces, nouveaux comptes) — données de démo. */
export const monthlyActivity: MonthlyActivityPoint[] = buildMonthlyActivity();

/** Quelques indicateurs de démonstration affichés sur la page À propos. */
export const demoIndicators = {
  averageResponseHours: 4,
  satisfactionRate: 96,
  visitsAccompanied: 100,
} as const;
