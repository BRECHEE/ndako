import { CalendarCheck, Heart, Lock, ShieldCheck, type LucideIcon } from 'lucide-react';
import { PHOTOS } from '@/data/media';
import type { PropertyType } from '@/types/property';

/** Visuels de la section « Explorer par type » de la page d'accueil. */
export const HOME_TYPE_IMAGES: Record<PropertyType, string> = {
  chambre: PHOTOS.bedroomWhite,
  studio: PHOTOS.livingCozyPlants,
  appartement: PHOTOS.apartmentBalconies,
  maison: PHOTOS.houseModernBrick,
  villa: PHOTOS.villaWhitePoolA,
};

export const HOW_IT_WORKS_STEPS: { title: string; description: string }[] = [
  {
    title: 'Recherchez selon vos critères',
    description:
      'Filtrez par quartier, type de logement, budget et équipements pour affiner votre recherche en quelques secondes.',
  },
  {
    title: 'Créez votre espace locataire',
    description:
      'Enregistrez vos coups de cœur dans vos favoris et retrouvez-les à chaque connexion. Compte de démonstration gratuit.',
  },
  {
    title: 'Demandez une visite',
    description:
      'Choisissez une date et un créneau : l’agent en charge du logement confirme le rendez-vous ou vous propose un report.',
  },
  {
    title: 'Emménagez sereinement',
    description:
      'Comparez les logements visités, posez vos questions et prenez votre décision avec toutes les informations en main.',
  },
];

export const HOME_ADVANTAGES: { title: string; description: string; icon: LucideIcon }[] = [
  {
    title: 'Annonces vérifiées',
    description: 'Chaque fiche est examinée par un administrateur avant sa mise en ligne.',
    icon: ShieldCheck,
  },
  {
    title: 'Propriétaires protégés',
    description: 'Les coordonnées des propriétaires restent strictement confidentielles.',
    icon: Lock,
  },
  {
    title: 'Visites organisées',
    description: 'Un créneau, un agent dédié : vous savez toujours où vous en êtes.',
    icon: CalendarCheck,
  },
  {
    title: 'Favoris conservés',
    description: 'Retrouvez vos coups de cœur à chaque connexion sur votre compte locataire.',
    icon: Heart,
  },
];
