/** Paramètres par défaut de la plateforme (modifiables par l'administrateur). */

import type { PlatformSettings } from '@/types/common';

export const defaultSettings: PlatformSettings = {
  platform_name: 'Ndako',
  tagline: 'Votre prochain chez-vous à Brazzaville',
  contact_email: 'bonjour@ndako.demo',
  contact_phone: '+242 06 100 00 01',
  contact_address: 'Avenue Amilcar Cabral, Brazzaville, République du Congo',
  updated_at: '2026-01-05T08:00:00.000Z',
};

/** Règles de gouvernance présentées (lecture seule) dans les paramètres administrateur. */
export const PLATFORM_RULES: { title: string; description: string }[] = [
  {
    title: 'Validation administrative obligatoire',
    description:
      'Aucune annonce n’est publiée sans l’approbation explicite d’un administrateur. Un agent ne peut jamais valider ses propres annonces.',
  },
  {
    title: 'Logements loués retirés du catalogue',
    description:
      'Dès qu’une annonce passe au statut « Loué », « Indisponible » ou « Archivée », elle disparaît automatiquement du catalogue public.',
  },
  {
    title: 'Données des propriétaires confidentielles',
    description:
      'Les coordonnées des propriétaires restent strictement privées : elles ne sont jamais exposées dans l’API publique ni affichées sur les fiches.',
  },
  {
    title: 'Visites réservées aux comptes locataires',
    description:
      'Une demande de visite nécessite un compte connecté. Les favoris sont enregistrés sur le compte de l’utilisateur.',
  },
  {
    title: 'Traçabilité des décisions',
    description:
      'Validations, rejets, changements de statut et gestion des visites sont horodatés dans le journal d’activité avec leur auteur.',
  },
];
