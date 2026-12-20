/**
 * DONNÉES DE DÉMONSTRATION — catalogue des quartiers de Brazzaville.
 *
 * Ajouter un quartier = ajouter une entrée ici (ou le créer depuis l'espace
 * administrateur). Aucune page n'a besoin d'être modifiée : les listes, filtres
 * et compteurs sont dérivés dynamiquement de ce catalogue.
 */

import type { Neighborhood } from '@/types/neighborhood';
import { NEIGHBORHOOD_IMAGES } from './media';

export const demoNeighborhoods: Neighborhood[] = [
  {
    id: 'neigh_bacongo',
    name: 'Bacongo',
    commune: 'Commune de Bacongo',
    description:
      'Quartier historique et vivant du sud de Brazzaville, Bacongo mêle ateliers d’art, marchés de proximité et rues ombragées. Apprécié des familles pour son ambiance chaleureuse et sa proximité avec la corniche.',
    image_url: NEIGHBORHOOD_IMAGES.bacongo.url,
    image_credit: NEIGHBORHOOD_IMAGES.bacongo.credit,
    is_popular: true,
    highlights: ['Corniche du fleuve', 'Ateliers d’art', 'Marchés de quartier'],
    created_at: '2026-01-12T09:00:00.000Z',
    updated_at: '2026-02-03T10:30:00.000Z',
  },
  {
    id: 'neigh_poto_poto',
    name: 'Poto-Poto',
    commune: 'Commune de Poto-Poto',
    description:
      'Cœur battant et commerçant de la capitale, Poto-Poto séduit par sa centralité : administrations, banques, écoles et commerces sont accessibles à pied ou en taxi. Idéal pour les actifs qui veulent tout à portée de main.',
    image_url: NEIGHBORHOOD_IMAGES.poto_poto.url,
    image_credit: NEIGHBORHOOD_IMAGES.poto_poto.credit,
    is_popular: true,
    highlights: ['Centre-ville à proximité', 'Transports faciles', 'Vie commerçante'],
    created_at: '2026-01-12T09:05:00.000Z',
    updated_at: '2026-02-03T10:35:00.000Z',
  },
  {
    id: 'neigh_moungali',
    name: 'Moungali',
    commune: 'Commune de Moungali',
    description:
      'Quartier animé et bien desservi, Moungali est réputé pour ses commerces, ses écoles et ses restaurants de rue. On y trouve de nombreux studios et appartements récents, pratiques pour les jeunes actifs.',
    image_url: NEIGHBORHOOD_IMAGES.moungali.url,
    image_credit: NEIGHBORHOOD_IMAGES.moungali.credit,
    is_popular: true,
    highlights: ['Écoles et lycées', 'Commerces de rue', 'Studios récents'],
    created_at: '2026-01-12T09:10:00.000Z',
    updated_at: '2026-02-03T10:40:00.000Z',
  },
  {
    id: 'neigh_ouenze',
    name: 'Ouenzé',
    commune: 'Commune d’Ouenzé',
    description:
      'Quartier populaire et chaleureux du nord de la capitale, Ouenzé vit au rythme de ses avenues commerçantes et de ses associations de quartier. Les loyers y restent accessibles, notamment pour les chambres et petits studios.',
    image_url: NEIGHBORHOOD_IMAGES.ouenze.url,
    image_credit: NEIGHBORHOOD_IMAGES.ouenze.credit,
    is_popular: false,
    highlights: ['Loyers accessibles', 'Avenues commerçantes', 'Transport en taxi'],
    created_at: '2026-01-12T09:15:00.000Z',
    updated_at: '2026-02-03T10:45:00.000Z',
  },
  {
    id: 'neigh_talangai',
    name: 'Talangaï',
    commune: 'Commune de Talangaï',
    description:
      'Grand quartier résidentiel du nord de Brazzaville, Talangaï offre un cadre pratique pour les familles et les actifs : marchés, écoles, cliniques et axes rapides vers le centre. Les maisons et appartements y sont souvent spacieux.',
    image_url: NEIGHBORHOOD_IMAGES.talangai.url,
    image_credit: NEIGHBORHOOD_IMAGES.talangai.credit,
    is_popular: true,
    highlights: ['Cadre familial', 'Grands marchés', 'Axes rapides'],
    created_at: '2026-01-12T09:20:00.000Z',
    updated_at: '2026-02-03T10:50:00.000Z',
  },
  {
    id: 'neigh_mfilou',
    name: 'Mfilou',
    commune: 'Commune de Mfilou',
    description:
      'Quartier en pleine croissance à l’ouest de Brazzaville, Mfilou se distingue par ses avenues larges et son habitat récent. C’est un bon compromis entre proximité du centre et loyers plus doux.',
    image_url: NEIGHBORHOOD_IMAGES.mfilou.url,
    image_credit: NEIGHBORHOOD_IMAGES.mfilou.credit,
    is_popular: false,
    highlights: ['Habitat récent', 'Avenues larges', 'Loyers modérés'],
    created_at: '2026-01-12T09:25:00.000Z',
    updated_at: '2026-02-03T10:55:00.000Z',
  },
  {
    id: 'neigh_makelekele',
    name: 'Makélékélé',
    commune: 'Commune de Makélékélé',
    description:
      'Premier arrondissement de la ville, Makélékélé est un quartier vivant et abordable. Ses ruelles commerçantes et sa population jeune en font un point de départ pratique pour un premier logement à Brazzaville.',
    image_url: NEIGHBORHOOD_IMAGES.makelekele.url,
    image_credit: NEIGHBORHOOD_IMAGES.makelekele.credit,
    is_popular: false,
    highlights: ['Premier loyer', 'Petits commerces', 'Vie de quartier'],
    created_at: '2026-01-12T09:30:00.000Z',
    updated_at: '2026-02-03T11:00:00.000Z',
  },
  {
    id: 'neigh_mpila',
    name: 'Mpila',
    commune: 'Commune de Moungali',
    description:
      'Posé sur les hauteurs qui dominent le fleuve Congo, Mpila est prisé pour ses vues dégagées, ses résidences calmes et sa proximité avec les grands axes. Un secteur recherché pour les villas et appartements de standing.',
    image_url: NEIGHBORHOOD_IMAGES.mpila.url,
    image_credit: NEIGHBORHOOD_IMAGES.mpila.credit,
    is_popular: true,
    highlights: ['Vue sur le fleuve Congo', 'Résidences calmes', 'Standing'],
    created_at: '2026-01-12T09:35:00.000Z',
    updated_at: '2026-02-03T11:05:00.000Z',
  },
  {
    id: 'neigh_madibou',
    name: 'Madibou',
    commune: 'Commune de Madibou',
    description:
      'Quartier résidentiel du sud de Brazzaville, Madibou séduit par ses lotissements récents, ses espaces verts et ses résidences sécurisées. On y trouve des appartements et villas récentes, appréciés des familles.',
    image_url: NEIGHBORHOOD_IMAGES.madibou.url,
    image_credit: NEIGHBORHOOD_IMAGES.madibou.credit,
    is_popular: false,
    highlights: ['Lotissements récents', 'Espaces verts', 'Résidences sécurisées'],
    created_at: '2026-01-12T09:40:00.000Z',
    updated_at: '2026-02-03T11:10:00.000Z',
  },
  {
    id: 'neigh_djiri',
    name: 'Djiri',
    commune: 'Commune de Djiri',
    description:
      'Aux portes du nord de Brazzaville, Djiri connaît un développement rapide : maisons récentes, grandes parcelles et nouveaux lotissements y côtoient encore les rues de terre rouge. Une option intéressante pour les projets familiaux.',
    image_url: NEIGHBORHOOD_IMAGES.djiri.url,
    image_credit: NEIGHBORHOOD_IMAGES.djiri.credit,
    is_popular: false,
    highlights: ['Maisons récentes', 'Grandes parcelles', 'En plein essor'],
    created_at: '2026-01-12T09:45:00.000Z',
    updated_at: '2026-02-03T11:15:00.000Z',
  },
];
