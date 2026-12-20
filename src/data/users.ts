/**
 * DONNÉES DE DÉMONSTRATION — comptes fictifs.
 *
 * ⚠️ Les mots de passe ci-dessous sont fictifs et stockés en clair UNIQUEMENT
 * pour simuler la connexion côté navigateur. Ce mécanisme n'offre AUCUNE sécurité
 * réelle et sera remplacé par l'API d'authentification Laravel.
 */

import type { DemoAccount, User } from '@/types/user';
import { daysAgo, hoursAgo } from './seedHelpers';

/** Mot de passe commun à tous les comptes de démonstration. */
export const DEMO_PASSWORD = 'demo1234';

export const demoAccounts: DemoAccount[] = [
  /* ---------------- Locataires (5) ---------------- */
  {
    id: 'usr_001',
    first_name: 'Grâce',
    last_name: 'Loubaki',
    email: 'grace.loubaki@ndako.demo',
    phone: '+242 06 512 34 78',
    role: 'user',
    is_active: true,
    bio: 'Infirmière à Moungali, à la recherche d’un appartement calme près du travail.',
    created_at: daysAgo(68),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr_002',
    first_name: 'Junior',
    last_name: 'Okemba',
    email: 'junior.okemba@ndako.demo',
    phone: '+242 05 478 21 09',
    role: 'user',
    is_active: true,
    bio: 'Jeune cadre bancaire, nouveau à Brazzaville.',
    created_at: daysAgo(45),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr_003',
    first_name: 'Merveille',
    last_name: 'Nkodia',
    email: 'merveille.nkodia@ndako.demo',
    phone: '+242 06 741 58 22',
    role: 'user',
    is_active: true,
    bio: 'Enseignante, je cherche un logement familial à Bacongo.',
    created_at: daysAgo(28),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr_004',
    first_name: 'Chris',
    last_name: 'Bantsimba',
    email: 'chris.bantsimba@ndako.demo',
    phone: '+242 05 630 97 41',
    role: 'user',
    is_active: true,
    created_at: daysAgo(12),
    password: DEMO_PASSWORD,
  },
  {
    id: 'usr_005',
    first_name: 'Divine',
    last_name: 'Tchicaya',
    email: 'divine.tchicaya@ndako.demo',
    phone: '+242 06 208 45 63',
    role: 'user',
    is_active: true,
    created_at: daysAgo(4),
    password: DEMO_PASSWORD,
  },

  /* ---------------- Agents (3) ---------------- */
  {
    id: 'agt_001',
    first_name: 'Yannick',
    last_name: 'Ondongo',
    email: 'yannick.ondongo@ndako.demo',
    phone: '+242 06 400 11 22',
    role: 'agent',
    is_active: true,
    agency_name: 'Ndako Partenaires',
    bio: 'Agent immobilier depuis 7 ans à Brazzaville. Spécialiste des quartiers Poto-Poto, Mpila et Madibou.',
    created_at: daysAgo(210),
    password: DEMO_PASSWORD,
  },
  {
    id: 'agt_002',
    first_name: 'Sarah',
    last_name: 'Bemba',
    email: 'sarah.bemba@ndako.demo',
    phone: '+242 06 455 33 90',
    role: 'agent',
    is_active: true,
    agency_name: 'Bacongo Conseil',
    bio: 'Accompagne les familles et les jeunes actifs dans leurs recherches à Bacongo, Moungali et Poto-Poto.',
    created_at: daysAgo(165),
    password: DEMO_PASSWORD,
  },
  {
    id: 'agt_003',
    first_name: 'Prince',
    last_name: 'Malonga',
    email: 'prince.malonga@ndako.demo',
    phone: '+242 05 392 76 14',
    role: 'agent',
    is_active: true,
    agency_name: 'Talangaï Habitat',
    bio: 'Conseiller spécialisé dans le grand nord de Brazzaville : Talangaï, Djiri, Mfilou et Makélékélé.',
    created_at: daysAgo(120),
    password: DEMO_PASSWORD,
  },

  /* ---------------- Administrateur (1) ---------------- */
  {
    id: 'adm_001',
    first_name: 'Nadia',
    last_name: 'Kanza',
    email: 'admin@ndako.demo',
    phone: '+242 06 100 00 01',
    role: 'admin',
    is_active: true,
    bio: 'Responsable de la validation des annonces et de la qualité du catalogue Ndako.',
    created_at: daysAgo(240),
    password: DEMO_PASSWORD,
  },
];

function stripPassword({ password: _password, ...user }: DemoAccount): User {
  return user;
}

/** Vue publique des comptes (sans mot de passe). */
export const demoUsers: User[] = demoAccounts.map(stripPassword);

/** Comptes mis en avant sur la page de connexion. */
export const DEMO_LOGIN_SHORTCUTS: { role: 'user' | 'agent' | 'admin'; email: string; user_id: string }[] =
  [
    { role: 'user', email: 'grace.loubaki@ndako.demo', user_id: 'usr_001' },
    { role: 'agent', email: 'yannick.ondongo@ndako.demo', user_id: 'agt_001' },
    { role: 'admin', email: 'admin@ndako.demo', user_id: 'adm_001' },
  ];

/** Horodatage de démonstration pour la dernière connexion (non utilisé dans les vues). */
export const DEMO_SESSION_HINT = hoursAgo(1);
