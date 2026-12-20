/**
 * Service des annonces immobilières.
 *
 * Règles de fonctionnement (appliquées côté « serveur simulé ») :
 *  - le catalogue public n'expose que les annonces validées ET disponibles ;
 *  - une annonce n'est publiée qu'après validation d'un administrateur ;
 *  - un agent ne peut pas valider ses propres annonces ;
 *  - les données propriétaire ne sortent jamais de la projection publique ;
 *  - chaque décision importante est tracée dans le journal d'activité.
 *
 * Endpoints REST prévus (Laravel) :
 *   GET    /properties                 GET    /properties/{id}
 *   GET    /properties/manage          POST   /properties
 *   PUT    /properties/{id}            POST   /properties/{id}/submit
 *   POST   /properties/{id}/approve    POST   /properties/{id}/reject
 *   PATCH  /properties/{id}/availability
 */

import { AVAILABILITY_LABELS, PROPERTY_TYPE_LABELS } from '@/utils/labels';
import { isPubliclyVisible, matchesStatusGroup } from '@/utils/propertyStatus';
import type { PaginatedResult } from '@/types/common';
import type { Neighborhood } from '@/types/neighborhood';
import {
  type AvailabilityStatus,
  type ManagementPropertyFilters,
  type Property,
  type PropertyInput,
  type PublicProperty,
  type PublicPropertyFilters,
} from '@/types/property';
import type { User } from '@/types/user';
import { apiClient, USE_MOCK_API } from './apiClient';
import {
  clone,
  mutateDb,
  normalizeText,
  nowIso,
  padNumber,
  readDb,
  recordActivity,
  simulateLatency,
} from '@/services/mock/mockDatabase';

/** Retire les données propriétaire et les métadonnées internes de modération. */
export function toPublicProperty(property: Property): PublicProperty {
  const copy: Omit<Property, 'owner' | 'rejection_reason' | 'verified_by'> &
    Partial<Pick<Property, 'owner' | 'rejection_reason' | 'verified_by'>> = {
    ...property,
    photos: property.photos.map((item) => ({ ...item })),
  };
  delete copy.owner;
  delete copy.rejection_reason;
  delete copy.verified_by;
  return copy;
}

function neighborhoodName(neighborhoods: Neighborhood[], id: string): string {
  return neighborhoods.find((item) => item.id === id)?.name ?? '';
}

function getNeighborhoodOrThrow(neighborhoods: Neighborhood[], neighborhoodId: string): Neighborhood {
  const neighborhood = neighborhoods.find((item) => item.id === neighborhoodId);
  if (!neighborhood) {
    throw new Error('Le quartier sélectionné est introuvable.');
  }
  return neighborhood;
}

function assertCanManage(property: Property, actor: User): void {
  if (actor.role === 'admin') return;
  if (actor.role === 'agent' && property.agent_id === actor.id) return;
  throw new Error("Vous n'êtes pas autorisé à gérer cette annonce.");
}

function validatePropertyInput(input: PropertyInput, neighborhoods: Neighborhood[]): void {
  if (input.title.trim().length < 10) {
    throw new Error("Le titre de l'annonce doit contenir au moins 10 caractères.");
  }
  if (input.description.trim().length < 40) {
    throw new Error('La description doit contenir au moins 40 caractères.');
  }
  if (input.monthly_price < 10000) {
    throw new Error('Le loyer mensuel minimum accepté est de 10 000 FCFA.');
  }
  if (input.surface_area <= 0) {
    throw new Error('La surface du logement doit être supérieure à 0 m².');
  }
  if (input.bedrooms < 1) {
    throw new Error('Le logement doit comporter au moins une chambre.');
  }
  if (input.bathrooms < 1) {
    throw new Error('Le logement doit comporter au moins une salle de bain.');
  }
  if (input.photos.length > 10) {
    throw new Error('Une annonce ne peut pas contenir plus de 10 photos.');
  }
  if (input.owner.full_name.trim().length < 3 || input.owner.phone.trim().length < 6) {
    throw new Error('Les informations propriétaire (nom et téléphone) sont obligatoires.');
  }
  getNeighborhoodOrThrow(neighborhoods, input.neighborhood_id);
}

/** Liste des champs importants modifiés (pour la traçabilité). */
function describeImportantChanges(before: Property, input: PropertyInput): string[] {
  const changes: string[] = [];
  if (before.title !== input.title) changes.push('titre');
  if (before.description !== input.description) changes.push('description');
  if (before.monthly_price !== input.monthly_price) changes.push('loyer');
  if (before.property_type !== input.property_type) changes.push('type de logement');
  if (before.neighborhood_id !== input.neighborhood_id) changes.push('quartier');
  if (before.surface_area !== input.surface_area) changes.push('surface');
  if (before.bedrooms !== input.bedrooms) changes.push('chambres');
  if (before.bathrooms !== input.bathrooms) changes.push('salles de bain');
  if (before.living_rooms !== input.living_rooms) changes.push('séjours');
  if (before.general_condition !== input.general_condition) changes.push('état général');
  const beforeAmenities = [
    before.water_available,
    before.electricity_available,
    before.parking_available,
  ].join('-');
  const afterAmenities = [
    input.water_available,
    input.electricity_available,
    input.parking_available,
  ].join('-');
  if (beforeAmenities !== afterAmenities) changes.push('équipements');
  const beforePhotos = before.photos.map((item) => item.url).join('|');
  const afterPhotos = input.photos.map((item) => item.url).join('|');
  if (beforePhotos !== afterPhotos) changes.push('photos');
  return changes;
}

function sortPublicProperties(items: Property[], sort: PublicPropertyFilters['sort']): Property[] {
  const sorted = [...items];
  switch (sort) {
    case 'price_asc':
      sorted.sort((a, b) => a.monthly_price - b.monthly_price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.monthly_price - a.monthly_price);
      break;
    case 'surface_desc':
      sorted.sort((a, b) => b.surface_area - a.surface_area);
      break;
    case 'newest':
    default:
      sorted.sort((a, b) => {
        const dateA = a.published_at ?? a.created_at;
        const dateB = b.published_at ?? b.created_at;
        return dateB.localeCompare(dateA);
      });
  }
  return sorted;
}

export const propertyService = {
  /** Catalogue public paginé et filtré (annonces validées + disponibles uniquement). */
  async listPublic(filters: PublicPropertyFilters = {}): Promise<PaginatedResult<PublicProperty>> {
    if (!USE_MOCK_API) {
      return apiClient.get<PaginatedResult<PublicProperty>>('/properties', {
        params: { ...filters },
      });
    }
    await simulateLatency();
    const database = readDb();
    let items = database.properties.filter(isPubliclyVisible);

    const type = filters.type;
    if (type && type !== 'all') {
      items = items.filter((item) => item.property_type === type);
    }
    if (filters.neighborhood && filters.neighborhood !== 'all') {
      items = items.filter((item) => item.neighborhood_id === filters.neighborhood);
    }
    if (typeof filters.min_price === 'number') {
      items = items.filter((item) => item.monthly_price >= filters.min_price!);
    }
    if (typeof filters.max_price === 'number') {
      items = items.filter((item) => item.monthly_price <= filters.max_price!);
    }
    if (typeof filters.bedrooms === 'number') {
      items = items.filter((item) => item.bedrooms >= filters.bedrooms!);
    }
    if (filters.water) items = items.filter((item) => item.water_available);
    if (filters.electricity) items = items.filter((item) => item.electricity_available);
    if (filters.parking) items = items.filter((item) => item.parking_available);
    if (filters.q?.trim()) {
      const needle = normalizeText(filters.q.trim());
      items = items.filter((item) => {
        const haystack = normalizeText(
          [
            item.title,
            item.description,
            item.reference,
            PROPERTY_TYPE_LABELS[item.property_type],
            neighborhoodName(database.neighborhoods, item.neighborhood_id),
          ].join(' '),
        );
        return haystack.includes(needle);
      });
    }

    const sorted = sortPublicProperties(items, filters.sort);
    const perPage = Math.min(Math.max(filters.per_page ?? 9, 1), 50);
    const requestedPage = Math.max(filters.page ?? 1, 1);
    const total = sorted.length;
    const lastPage = Math.max(1, Math.ceil(total / perPage));
    const start = (requestedPage - 1) * perPage;

    return {
      data: sorted.slice(start, start + perPage).map(toPublicProperty),
      meta: {
        current_page: requestedPage,
        last_page: lastPage,
        per_page: perPage,
        total,
      },
    };
  },

  /** Fiche publique d'une annonce. Retourne null si l'annonce n'est pas (ou plus) publiée. */
  async getPublicById(id: string): Promise<PublicProperty | null> {
    if (!USE_MOCK_API) {
      try {
        return await apiClient.get<PublicProperty>(`/properties/${encodeURIComponent(id)}`);
      } catch (error) {
        if (error instanceof Error && 'status' in error && error.status === 404) return null;
        throw error;
      }
    }
    await simulateLatency();
    const database = readDb();
    const property = database.properties.find((item) => item.id === id);
    if (!property || !isPubliclyVisible(property)) return null;
    return toPublicProperty(property);
  },

  /**
   * Liste de gestion (agent : ses annonces ; admin : toutes).
   * Retourne les annonces complètes, y compris non publiques.
   */
  async listForManagement(filters: ManagementPropertyFilters = {}): Promise<Property[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Property[]>('/properties/manage', { params: { ...filters } });
    }
    await simulateLatency();
    const database = readDb();
    let items = [...database.properties];

    if (filters.agent_id) {
      items = items.filter((item) => item.agent_id === filters.agent_id);
    }
    if (filters.status && filters.status !== 'all') {
      items = items.filter((item) => matchesStatusGroup(item, filters.status!));
    }
    if (filters.verification_status && filters.verification_status !== 'all') {
      items = items.filter((item) => item.verification_status === filters.verification_status);
    }
    if (filters.neighborhood_id) {
      items = items.filter((item) => item.neighborhood_id === filters.neighborhood_id);
    }
    if (filters.q?.trim()) {
      const needle = normalizeText(filters.q.trim());
      items = items.filter((item) =>
        normalizeText(
          [
            item.title,
            item.reference,
            item.description,
            neighborhoodName(database.neighborhoods, item.neighborhood_id),
          ].join(' '),
        ).includes(needle),
      );
    }

    switch (filters.sort) {
      case 'updated':
        items.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
        break;
      case 'oldest_submitted':
        items.sort((a, b) => a.updated_at.localeCompare(b.updated_at));
        break;
      case 'newest':
      default:
        items.sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    return items.map(clone);
  },

  /** Récupère une annonce complète (édition agent / administration). */
  async getById(id: string): Promise<Property | null> {
    if (!USE_MOCK_API) {
      try {
        return await apiClient.get<Property>(`/properties/${encodeURIComponent(id)}/manage`);
      } catch (error) {
        if (error instanceof Error && 'status' in error && error.status === 404) return null;
        throw error;
      }
    }
    await simulateLatency();
    const property = readDb().properties.find((item) => item.id === id);
    return property ? clone(property) : null;
  },

  /** Crée un brouillon d'annonce pour le compte agent. */
  async create(agentId: string, input: PropertyInput): Promise<Property> {
    if (!USE_MOCK_API) {
      return apiClient.post<Property>('/properties', input);
    }
    await simulateLatency();
    return mutateDb((database) => {
      const agent = database.users.find((item) => item.id === agentId);
      if (!agent || agent.role !== 'agent' || !agent.is_active) {
        throw new Error('Seul un agent actif peut enregistrer une annonce.');
      }
      validatePropertyInput(input, database.neighborhoods);

      const numericId = database.counters.property;
      database.counters.property += 1;
      const id = `prop_${padNumber(numericId)}`;
      const now = nowIso();
      const property: Property = {
        id,
        reference: `NDK-${padNumber(numericId)}`,
        title: input.title.trim(),
        description: input.description.trim(),
        monthly_price: input.monthly_price,
        property_type: input.property_type,
        neighborhood_id: input.neighborhood_id,
        bedrooms: input.bedrooms,
        bathrooms: input.bathrooms,
        living_rooms: input.living_rooms,
        surface_area: input.surface_area,
        water_available: input.water_available,
        electricity_available: input.electricity_available,
        parking_available: input.parking_available,
        general_condition: input.general_condition,
        availability_status: 'draft',
        verification_status: 'unverified',
        agent_id: agentId,
        created_at: now,
        updated_at: now,
        last_verified_at: null,
        published_at: null,
        verified_by: null,
        rejection_reason: null,
        photos: input.photos.map((item, index) => ({
          id: `${id}_photo_${index + 1}_${Date.now()}`,
          url: item.url,
        })),
        owner: {
          full_name: input.owner.full_name.trim(),
          phone: input.owner.phone.trim(),
        },
      };
      database.properties.push(property);

      recordActivity(database, {
        actor_id: agent.id,
        actor_name: `${agent.first_name} ${agent.last_name}`,
        actor_role: agent.role,
        action: 'property.created',
        entity_type: 'property',
        entity_id: property.id,
        description: `${agent.first_name} ${agent.last_name} a créé le brouillon « ${property.title} ».`,
        metadata: { agent_id: agent.id, reference: property.reference },
      });

      return clone(property);
    });
  },

  /** Met à jour une annonce (agent propriétaire ou administrateur). */
  async update(propertyId: string, actor: User, input: PropertyInput): Promise<Property> {
    if (!USE_MOCK_API) {
      return apiClient.put<Property>(`/properties/${encodeURIComponent(propertyId)}`, input);
    }
    await simulateLatency();
    return mutateDb((database) => {
      const property = database.properties.find((item) => item.id === propertyId);
      if (!property) throw new Error('Annonce introuvable.');
      assertCanManage(property, actor);
      validatePropertyInput(input, database.neighborhoods);

      const changes = describeImportantChanges(property, input);
      const wasPublished = isPubliclyVisible(property);

      property.title = input.title.trim();
      property.description = input.description.trim();
      property.monthly_price = input.monthly_price;
      property.property_type = input.property_type;
      property.neighborhood_id = input.neighborhood_id;
      property.bedrooms = input.bedrooms;
      property.bathrooms = input.bathrooms;
      property.living_rooms = input.living_rooms;
      property.surface_area = input.surface_area;
      property.water_available = input.water_available;
      property.electricity_available = input.electricity_available;
      property.parking_available = input.parking_available;
      property.general_condition = input.general_condition;
      property.photos = input.photos.map((item, index) => ({
        id: item.id || `${property.id}_photo_${index + 1}`,
        url: item.url,
      }));
      property.owner = {
        full_name: input.owner.full_name.trim(),
        phone: input.owner.phone.trim(),
      };
      property.updated_at = nowIso();

      // Une annonce rejetée reste en brouillon tant qu'elle n'est pas re-soumise.
      const detail = changes.length > 0 ? ` (${changes.join(', ')})` : '';
      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'property.updated',
        entity_type: 'property',
        entity_id: property.id,
        description: wasPublished
          ? `Modification importante tracée : ${actor.first_name} ${actor.last_name} a mis à jour l'annonce publiée « ${property.title} »${detail}.`
          : `${actor.first_name} ${actor.last_name} a modifié l'annonce « ${property.title} »${detail}.`,
        metadata: { agent_id: property.agent_id, reference: property.reference },
      });

      return clone(property);
    });
  },

  /** Soumet une annonce (brouillon ou rejetée) à la validation administrative. */
  async submitForValidation(propertyId: string, actor: User): Promise<Property> {
    if (!USE_MOCK_API) {
      return apiClient.post<Property>(`/properties/${encodeURIComponent(propertyId)}/submit`);
    }
    await simulateLatency();
    return mutateDb((database) => {
      const property = database.properties.find((item) => item.id === propertyId);
      if (!property) throw new Error('Annonce introuvable.');
      if (actor.role !== 'agent' || property.agent_id !== actor.id) {
        throw new Error("Seul l'agent en charge de l'annonce peut la soumettre à validation.");
      }
      if (property.availability_status === 'pending' && property.verification_status === 'pending') {
        throw new Error('Cette annonce est déjà en attente de validation.');
      }
      if (property.verification_status === 'approved') {
        throw new Error("Cette annonce est déjà validée : elle n'a pas besoin d'être soumise à nouveau.");
      }
      if (!['draft'].includes(property.availability_status)) {
        throw new Error('Seul un brouillon peut être soumis à validation.');
      }
      if (property.photos.length < 1) {
        throw new Error("Ajoutez au moins une photo avant de soumettre l'annonce.");
      }
      if (property.description.trim().length < 40) {
        throw new Error('La description doit contenir au moins 40 caractères.');
      }
      getNeighborhoodOrThrow(database.neighborhoods, property.neighborhood_id);

      property.availability_status = 'pending';
      property.verification_status = 'pending';
      property.rejection_reason = null;
      property.updated_at = nowIso();

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'property.submitted',
        entity_type: 'property',
        entity_id: property.id,
        description: `${actor.first_name} ${actor.last_name} a soumis « ${property.title} » à validation.`,
        metadata: { agent_id: property.agent_id, reference: property.reference },
      });

      return clone(property);
    });
  },

  /** Validation administrative : l'annonce devient publique et disponible. */
  async approve(propertyId: string, actor: User, note?: string): Promise<Property> {
    if (!USE_MOCK_API) {
      return apiClient.post<Property>(`/properties/${encodeURIComponent(propertyId)}/approve`, {
        note,
      });
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut valider une annonce.');
      }
      const property = database.properties.find((item) => item.id === propertyId);
      if (!property) throw new Error('Annonce introuvable.');
      // Règle de séparation des rôles : un agent ne peut jamais valider ses propres annonces.
      if (property.agent_id === actor.id) {
        throw new Error('Un agent ne peut pas valider ses propres annonces.');
      }
      if (property.availability_status !== 'pending' || property.verification_status !== 'pending') {
        throw new Error("Cette annonce n'est pas en attente de validation.");
      }

      const now = nowIso();
      property.verification_status = 'approved';
      property.availability_status = 'available';
      property.verified_by = actor.id;
      property.last_verified_at = now;
      property.published_at = property.published_at ?? now;
      property.rejection_reason = null;
      property.updated_at = now;

      const cleanNote = note?.trim();
      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'property.approved',
        entity_type: 'property',
        entity_id: property.id,
        description: `${actor.first_name} ${actor.last_name} a validé et publié l'annonce « ${property.title} ».${cleanNote ? ` Note : ${cleanNote}` : ''}`,
        metadata: { agent_id: property.agent_id, reference: property.reference },
      });

      return clone(property);
    });
  },

  /** Rejet administratif motivé : l'annonce retourne en brouillon chez l'agent. */
  async reject(propertyId: string, actor: User, reason: string): Promise<Property> {
    if (!USE_MOCK_API) {
      return apiClient.post<Property>(`/properties/${encodeURIComponent(propertyId)}/reject`, {
        reason,
      });
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut rejeter une annonce.');
      }
      const property = database.properties.find((item) => item.id === propertyId);
      if (!property) throw new Error('Annonce introuvable.');
      if (property.agent_id === actor.id) {
        throw new Error('Un agent ne peut pas valider ses propres annonces.');
      }
      if (property.availability_status !== 'pending' || property.verification_status !== 'pending') {
        throw new Error("Cette annonce n'est pas en attente de validation.");
      }
      const cleanReason = reason.trim();
      if (cleanReason.length < 10) {
        throw new Error('Merci d’indiquer un motif de rejet explicite (10 caractères minimum).');
      }

      const now = nowIso();
      property.verification_status = 'rejected';
      property.availability_status = 'draft';
      property.rejection_reason = cleanReason;
      property.verified_by = actor.id;
      property.last_verified_at = null;
      property.updated_at = now;

      const excerpt = cleanReason.length > 140 ? `${cleanReason.slice(0, 137)}…` : cleanReason;
      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'property.rejected',
        entity_type: 'property',
        entity_id: property.id,
        description: `${actor.first_name} ${actor.last_name} a rejeté l'annonce « ${property.title} ». Motif : ${excerpt}`,
        metadata: { agent_id: property.agent_id, reference: property.reference },
      });

      return clone(property);
    });
  },

  /**
   * Change la disponibilité d'une annonce déjà validée
   * (disponible ↔ indisponible, loué, archivé).
   */
  async changeAvailability(
    propertyId: string,
    actor: User,
    status: AvailabilityStatus,
    note?: string,
  ): Promise<Property> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Property>(
        `/properties/${encodeURIComponent(propertyId)}/availability`,
        { availability_status: status, note },
      );
    }
    await simulateLatency();
    return mutateDb((database) => {
      const property = database.properties.find((item) => item.id === propertyId);
      if (!property) throw new Error('Annonce introuvable.');
      assertCanManage(property, actor);

      if (status === 'pending' || status === 'draft') {
        throw new Error(
          'Ce statut ne peut pas être appliqué directement : utilisez la soumission à validation.',
        );
      }
      if (status === 'available' && property.verification_status !== 'approved') {
        throw new Error(
          "Une annonce doit être validée par un administrateur avant d'être publiée.",
        );
      }
      if (property.verification_status !== 'approved') {
        throw new Error(
          'Seule une annonce validée par un administrateur peut changer de disponibilité.',
        );
      }
      if (property.availability_status === status) {
        throw new Error('Cette annonce possède déjà ce statut.');
      }

      const previous = property.availability_status;
      property.availability_status = status;
      property.updated_at = nowIso();

      const previousLabel = AVAILABILITY_LABELS[previous];
      const nextLabel = AVAILABILITY_LABELS[status];
      const extra =
        status === 'rented'
          ? ' Le logement est retiré du catalogue public.'
          : status === 'archived'
            ? " L'annonce est archivée et n'apparaît plus publiquement."
            : status === 'unavailable'
              ? ' Le logement est masqué du catalogue public.'
              : ' Le logement est de nouveau visible publiquement.';

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: `${actor.first_name} ${actor.last_name}`,
        actor_role: actor.role,
        action: 'property.status_changed',
        entity_type: 'property',
        entity_id: property.id,
        description: `${actor.first_name} ${actor.last_name} a fait passer « ${property.title} » de « ${previousLabel} » à « ${nextLabel} ».${extra}${note?.trim() ? ` Note : ${note.trim()}` : ''}`,
        metadata: {
          agent_id: property.agent_id,
          reference: property.reference,
          from: previous,
          to: status,
        },
      });

      return clone(property);
    });
  },
};
