/**
 * Service des quartiers — le catalogue est entièrement piloté par les données.
 * Ajouter, modifier ou retirer un quartier (espace admin) met à jour toutes
 * les pages publiques sans modification de code.
 *
 * Endpoints REST prévus (Laravel) :
 *   GET /neighborhoods   POST /neighborhoods   PUT /neighborhoods/{id}   DELETE /neighborhoods/{id}
 */

import { EDITORIAL_IMAGES } from '@/data';
import { isPubliclyVisible } from '@/utils/propertyStatus';
import { isValidHttpUrl, slugify } from '@/utils/validators';
import type {
  Neighborhood,
  NeighborhoodInput,
  NeighborhoodWithStats,
} from '@/types/neighborhood';
import type { User } from '@/types/user';
import { apiClient, USE_MOCK_API } from './apiClient';
import {
  clone,
  mutateDb,
  nowIso,
  readDb,
  recordActivity,
  simulateLatency,
  type DemoDatabase,
} from '@/services/mock/mockDatabase';

function computeStats(neighborhood: Neighborhood, database: DemoDatabase): NeighborhoodWithStats {
  const linked = database.properties.filter((item) => item.neighborhood_id === neighborhood.id);
  const available = linked.filter(isPubliclyVisible);
  const prices = available.map((item) => item.monthly_price);
  return {
    ...clone(neighborhood),
    available_properties: available.length,
    total_properties: linked.length,
    min_price: prices.length > 0 ? Math.min(...prices) : null,
  };
}

function validateInput(input: NeighborhoodInput, database: DemoDatabase, currentId?: string): void {
  const name = input.name.trim();
  if (name.length < 3 || name.length > 40) {
    throw new Error('Le nom du quartier doit contenir entre 3 et 40 caractères.');
  }
  if (input.commune.trim().length < 3) {
    throw new Error('La commune est obligatoire.');
  }
  if (input.description.trim().length < 20) {
    throw new Error('La description doit contenir au moins 20 caractères.');
  }
  if (!isValidHttpUrl(input.image_url.trim())) {
    throw new Error('L’image illustrative doit être une URL valide (http ou https).');
  }
  const duplicate = database.neighborhoods.find(
    (item) => item.name.trim().toLowerCase() === name.toLowerCase() && item.id !== currentId,
  );
  if (duplicate) {
    throw new Error(`Le quartier « ${name} » existe déjà dans le catalogue.`);
  }
}

function sanitizeHighlights(highlights: string[]): string[] {
  return highlights
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 5);
}

export const neighborhoodService = {
  /** Catalogue des quartiers avec compteurs de logements calculés. */
  async list(): Promise<NeighborhoodWithStats[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<NeighborhoodWithStats[]>('/neighborhoods');
    }
    await simulateLatency();
    const database = readDb();
    return database.neighborhoods
      .map((item) => computeStats(item, database))
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  },

  async create(actor: User, input: NeighborhoodInput): Promise<Neighborhood> {
    if (!USE_MOCK_API) {
      return apiClient.post<Neighborhood>('/neighborhoods', input);
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut gérer les quartiers.');
      }
      validateInput(input, database);
      const baseSlug = slugify(input.name) || 'quartier';
      let id = `neigh_${baseSlug}`;
      let suffix = 2;
      while (database.neighborhoods.some((item) => item.id === id)) {
        id = `neigh_${baseSlug}-${suffix}`;
        suffix += 1;
      }
      const now = nowIso();
      const neighborhood: Neighborhood = {
        id,
        name: input.name.trim(),
        commune: input.commune.trim(),
        description: input.description.trim(),
        image_url: input.image_url.trim() || EDITORIAL_IMAGES.ctaVilla,
        is_popular: input.is_popular,
        highlights: sanitizeHighlights(input.highlights),
        created_at: now,
        updated_at: now,
      };
      database.neighborhoods.push(neighborhood);

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'neighborhood.created',
        entity_type: 'neighborhood',
        entity_id: neighborhood.id,
        description: `${actor.first_name} ${actor.last_name} a ajouté le quartier « ${neighborhood.name} » (${neighborhood.commune}).`,
      });

      return clone(neighborhood);
    });
  },

  async update(actor: User, id: string, input: NeighborhoodInput): Promise<Neighborhood> {
    if (!USE_MOCK_API) {
      return apiClient.put<Neighborhood>(`/neighborhoods/${encodeURIComponent(id)}`, input);
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut gérer les quartiers.');
      }
      const neighborhood = database.neighborhoods.find((item) => item.id === id);
      if (!neighborhood) throw new Error('Quartier introuvable.');
      validateInput(input, database, id);

      neighborhood.name = input.name.trim();
      neighborhood.commune = input.commune.trim();
      neighborhood.description = input.description.trim();
      neighborhood.image_url = input.image_url.trim();
      neighborhood.is_popular = input.is_popular;
      neighborhood.highlights = sanitizeHighlights(input.highlights);
      neighborhood.updated_at = nowIso();

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'neighborhood.updated',
        entity_type: 'neighborhood',
        entity_id: neighborhood.id,
        description: `${actor.first_name} ${actor.last_name} a mis à jour le quartier « ${neighborhood.name} ».`,
      });

      return clone(neighborhood);
    });
  },

  async remove(actor: User, id: string): Promise<void> {
    if (!USE_MOCK_API) {
      await apiClient.delete(`/neighborhoods/${encodeURIComponent(id)}`);
      return;
    }
    await simulateLatency();
    mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut gérer les quartiers.');
      }
      const index = database.neighborhoods.findIndex((item) => item.id === id);
      if (index === -1) throw new Error('Quartier introuvable.');
      const neighborhood = database.neighborhoods[index];
      const linkedCount = database.properties.filter((item) => item.neighborhood_id === id).length;
      if (linkedCount > 0) {
        throw new Error(
          `Impossible de supprimer « ${neighborhood.name} » : ${linkedCount} logement(s) y sont rattachés (publiés ou non).`,
        );
      }
      database.neighborhoods.splice(index, 1);

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'neighborhood.deleted',
        entity_type: 'neighborhood',
        entity_id: id,
        description: `${actor.first_name} ${actor.last_name} a supprimé le quartier « ${neighborhood.name} » du catalogue.`,
      });
    });
  },
};
