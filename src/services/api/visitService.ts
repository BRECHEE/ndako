/**
 * Service des demandes de visite.
 *
 * Règles :
 *  - une demande nécessite un compte locataire actif ;
 *  - le logement doit être publié (validé + disponible) ;
 *  - l'agent responsable est celui de l'annonce ; l'admin peut réaffecter ;
 *  - chaque transition (confirmation, report, annulation, réalisation) est tracée.
 *
 * Endpoints REST prévus (Laravel) :
 *   GET   /visits                   POST  /visits
 *   PATCH /visits/{id}/status       PATCH /visits/{id}/reassign
 */

import {
  VISIT_STATUS_LABELS,
  isActiveVisitStatus,
} from '@/utils/labels';
import { formatVisitDate, formatTimeSlot, isFutureDate } from '@/utils/formatDate';
import { isValidCongoPhone } from '@/utils/validators';
import { isPubliclyVisible } from '@/utils/propertyStatus';
import { VISIT_TIME_SLOTS, type Visit, type VisitDetails, type VisitFilters, type VisitInput, type VisitStatus, type VisitStatusUpdate } from '@/types/visit';
import type { User } from '@/types/user';
import { apiClient, USE_MOCK_API } from './apiClient';
import {
  clone,
  mutateDb,
  readDb,
  recordActivity,
  simulateLatency,
  toPublicUser,
  type DemoDatabase,
} from '@/services/mock/mockDatabase';

function fullName(user: { first_name: string; last_name: string }): string {
  return `${user.first_name} ${user.last_name}`;
}

/** Enrichit une visite avec son logement, son locataire et son agent (équivalent des relations Eloquent). */
function toVisitDetails(database: DemoDatabase, visit: Visit): VisitDetails {
  const property = database.properties.find((item) => item.id === visit.property_id);
  const neighborhood = property
    ? database.neighborhoods.find((item) => item.id === property.neighborhood_id)
    : undefined;
  const tenant = database.users.find((item) => item.id === visit.user_id);
  const agent = database.users.find((item) => item.id === visit.agent_id);

  const fallbackUser = (id: string): User => ({
    id,
    first_name: 'Compte',
    last_name: 'supprimé',
    email: '—',
    phone: '—',
    role: 'user',
    is_active: false,
    created_at: new Date(0).toISOString(),
  });

  return {
    ...clone(visit),
    property: {
      id: property?.id ?? visit.property_id,
      title: property?.title ?? 'Logement indisponible',
      cover_url: property?.photos[0]?.url ?? null,
      monthly_price: property?.monthly_price ?? 0,
      property_type: property?.property_type ?? 'appartement',
      neighborhood_name: neighborhood?.name ?? '—',
      availability_status: property?.availability_status ?? 'archived',
      is_public: property ? isPubliclyVisible(property) : false,
    },
    user: tenant ? toPublicUser(tenant) : fallbackUser(visit.user_id),
    agent: agent ? toPublicUser(agent) : fallbackUser(visit.agent_id),
  };
}

interface TransitionRule {
  from: VisitStatus[];
  actor: 'agent' | 'user-or-agent' | 'admin-only';
}

const TRANSITIONS: Partial<Record<VisitStatus, TransitionRule>> = {
  confirmed: { from: ['pending', 'rescheduled'], actor: 'agent' },
  rescheduled: { from: ['pending', 'confirmed'], actor: 'agent' },
  cancelled: { from: ['pending', 'confirmed', 'rescheduled'], actor: 'user-or-agent' },
  completed: { from: ['confirmed'], actor: 'agent' },
};

export const visitService = {
  /** Liste enrichie des visites, filtrable selon le rôle ou l'espace. */
  async list(filters: VisitFilters = {}): Promise<VisitDetails[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<VisitDetails[]>('/visits', { params: { ...filters } });
    }
    await simulateLatency();
    const database = readDb();
    let visits = [...database.visits];

    if (filters.status && filters.status !== 'all') {
      visits = visits.filter((item) => item.status === filters.status);
    }
    if (filters.user_id) visits = visits.filter((item) => item.user_id === filters.user_id);
    if (filters.agent_id) visits = visits.filter((item) => item.agent_id === filters.agent_id);
    if (filters.property_id) {
      visits = visits.filter((item) => item.property_id === filters.property_id);
    }
    if (filters.search?.trim()) {
      const needle = filters.search.trim().toLowerCase();
      const enriched = visits.map((visit) => toVisitDetails(database, visit));
      return enriched.filter((visit) =>
        [
          visit.reference,
          visit.property.title,
          fullName(visit.user),
          visit.user.email,
          visit.contact_phone,
        ]
          .join(' ')
          .toLowerCase()
          .includes(needle),
      );
    }

    visits.sort((a, b) => b.created_at.localeCompare(a.created_at));
    return visits.map((visit) => toVisitDetails(database, visit));
  },

  /** Crée une demande de visite (compte locataire requis, logement public requis). */
  async create(actor: User, input: VisitInput): Promise<Visit> {
    if (!USE_MOCK_API) {
      return apiClient.post<Visit>('/visits', input);
    }
    await simulateLatency(300, 480);
    return mutateDb((database) => {
      const account = database.users.find((item) => item.id === actor.id);
      if (!account || account.role !== 'user' || !account.is_active) {
        throw new Error(
          'Une demande de visite nécessite un compte locataire actif. Connectez-vous pour continuer.',
        );
      }
      const property = database.properties.find((item) => item.id === input.property_id);
      if (!property || !isPubliclyVisible(property)) {
        throw new Error("Ce logement n'est plus disponible pour une visite.");
      }
      if (!isFutureDate(input.preferred_date)) {
        throw new Error('La visite doit être planifiée au moins le lendemain d’aujourd’hui.');
      }
      if (!VISIT_TIME_SLOTS.some((slot) => slot.value === input.preferred_time)) {
        throw new Error('Merci de choisir un créneau horaire proposé.');
      }
      if (!isValidCongoPhone(input.contact_phone)) {
        throw new Error('Numéro de téléphone de contact invalide.');
      }
      const message = input.message?.trim() ?? '';
      if (message.length > 500) {
        throw new Error('Le message ne doit pas dépasser 500 caractères.');
      }

      const duplicate = database.visits.find(
        (item) =>
          item.user_id === actor.id &&
          item.property_id === property.id &&
          isActiveVisitStatus(item.status),
      );
      if (duplicate) {
        throw new Error('Vous avez déjà une demande de visite en cours pour ce logement.');
      }

      const numericId = database.counters.visit;
      database.counters.visit += 1;
      const now = new Date().toISOString();
      const visit: Visit = {
        id: `visit_${String(numericId).padStart(3, '0')}`,
        reference: `VIS-${String(numericId).padStart(4, '0')}`,
        user_id: actor.id,
        property_id: property.id,
        preferred_date: input.preferred_date,
        preferred_time: input.preferred_time,
        contact_phone: input.contact_phone.trim(),
        message: message || null,
        status: 'pending',
        agent_id: property.agent_id,
        agent_note: null,
        created_at: now,
        updated_at: now,
      };
      database.visits.push(visit);

      recordActivity(database, {
        actor_id: account.id,
        actor_name: fullName(account),
        actor_role: 'user',
        action: 'visit.created',
        entity_type: 'visit',
        entity_id: visit.id,
        description: `${fullName(account)} a demandé une visite pour « ${property.title} » (${formatVisitDate(visit.preferred_date, { short: true })} à ${formatTimeSlot(visit.preferred_time)}).`,
        metadata: {
          agent_id: property.agent_id,
          property_id: property.id,
          reference: visit.reference,
        },
      });

      return clone(visit);
    });
  },

  /** Change le statut d'une visite (confirmer, reporter, annuler, marquer effectuée). */
  async updateStatus(visitId: string, actor: User, update: VisitStatusUpdate): Promise<Visit> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Visit>(`/visits/${encodeURIComponent(visitId)}/status`, update);
    }
    await simulateLatency();
    return mutateDb((database) => {
      const visit = database.visits.find((item) => item.id === visitId);
      if (!visit) throw new Error('Demande de visite introuvable.');
      const property = database.properties.find((item) => item.id === visit.property_id);
      const tenant = database.users.find((item) => item.id === visit.user_id);

      const target = update.status;
      const rule = TRANSITIONS[target];
      if (!rule) {
        throw new Error('Cette transition de statut n’est pas autorisée.');
      }

      // Contrôle des permissions selon le rôle et la transition.
      const isAdmin = actor.role === 'admin';
      const isAssignedAgent = actor.role === 'agent' && visit.agent_id === actor.id;
      const isOwnerTenant = actor.role === 'user' && visit.user_id === actor.id;

      if (rule.actor === 'admin-only') {
        if (!isAdmin) throw new Error('Action réservée à l’administration.');
      } else if (rule.actor === 'agent') {
        if (!isAdmin && !isAssignedAgent) {
          throw new Error('Seul l’agent en charge de cette visite (ou un administrateur) peut effectuer cette action.');
        }
      } else if (!isAdmin && !isAssignedAgent && !isOwnerTenant) {
        throw new Error('Vous n’êtes pas autorisé à modifier cette demande de visite.');
      }

      if (!rule.from.includes(visit.status)) {
        throw new Error(
          `Action impossible : la visite est actuellement « ${VISIT_STATUS_LABELS[visit.status]} ».`,
        );
      }

      if (target === 'rescheduled') {
        if (!update.preferred_date || !update.preferred_time) {
          throw new Error('Indiquez la nouvelle date et le nouveau créneau de la visite.');
        }
        if (!isFutureDate(update.preferred_date)) {
          throw new Error('La nouvelle date doit être postérieure à aujourd’hui.');
        }
        if (!VISIT_TIME_SLOTS.some((slot) => slot.value === update.preferred_time)) {
          throw new Error('Merci de choisir un créneau horaire proposé.');
        }
      }

      const cleanNote = update.agent_note?.trim();
      if (cleanNote && cleanNote.length > 400) {
        throw new Error('La note ne doit pas dépasser 400 caractères.');
      }

      const previousDate = visit.preferred_date;
      const previousTime = visit.preferred_time;
      visit.status = target;
      if (target === 'rescheduled') {
        visit.preferred_date = update.preferred_date!;
        visit.preferred_time = update.preferred_time!;
      }
      if (update.agent_note !== undefined) {
        visit.agent_note = cleanNote || null;
      }
      visit.updated_at = new Date().toISOString();

      const actorName = fullName(actor);
      const propertyTitle = property?.title ?? 'un logement';
      const tenantName = tenant ? fullName(tenant) : 'le locataire';
      let description: string;
      switch (target) {
        case 'confirmed':
          description = `${actorName} a confirmé la visite de ${tenantName} pour « ${propertyTitle} » (${formatVisitDate(visit.preferred_date, { short: true })} à ${formatTimeSlot(visit.preferred_time)}).`;
          break;
        case 'rescheduled':
          description = `${actorName} a reporté la visite de ${tenantName} pour « ${propertyTitle} » du ${formatVisitDate(previousDate, { short: true })} ${formatTimeSlot(previousTime)} au ${formatVisitDate(visit.preferred_date, { short: true })} ${formatTimeSlot(visit.preferred_time)}.`;
          break;
        case 'cancelled':
          description =
            actor.role === 'user'
              ? `${actorName} a annulé sa demande de visite pour « ${propertyTitle} ».`
              : `${actorName} a annulé la visite de ${tenantName} pour « ${propertyTitle} ».`;
          break;
        case 'completed':
          description = `${actorName} a marqué comme effectuée la visite de ${tenantName} pour « ${propertyTitle} ».`;
          break;
        default:
          description = `${actorName} a mis à jour la visite ${visit.reference}.`;
      }
      if (cleanNote && target !== 'rescheduled') description += ` Note : ${cleanNote}`;

      recordActivity(database, {
        actor_id: actor.id,
        actor_name: actorName,
        actor_role: actor.role,
        action: `visit.${target}` as
          | 'visit.confirmed'
          | 'visit.rescheduled'
          | 'visit.cancelled'
          | 'visit.completed',
        entity_type: 'visit',
        entity_id: visit.id,
        description,
        metadata: {
          agent_id: visit.agent_id,
          user_id: visit.user_id,
          property_id: visit.property_id,
          reference: visit.reference,
        },
      });

      return clone(visit);
    });
  },

  /** Réaffecte une visite active à un autre agent (administrateur uniquement). */
  async reassign(visitId: string, actor: User, newAgentId: string, note?: string): Promise<Visit> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Visit>(`/visits/${encodeURIComponent(visitId)}/reassign`, {
        agent_id: newAgentId,
        note,
      });
    }
    await simulateLatency();
    return mutateDb((database) => {
      if (actor.role !== 'admin') {
        throw new Error('Seul un administrateur peut réaffecter une visite.');
      }
      const visit = database.visits.find((item) => item.id === visitId);
      if (!visit) throw new Error('Demande de visite introuvable.');
      if (!isActiveVisitStatus(visit.status)) {
        throw new Error('Impossible de réaffecter une visite clôturée.');
      }
      const newAgent = database.users.find((item) => item.id === newAgentId);
      if (!newAgent || newAgent.role !== 'agent' || !newAgent.is_active) {
        throw new Error('L’agent sélectionné est introuvable ou inactif.');
      }
      if (visit.agent_id === newAgentId) {
        throw new Error('Cette visite est déjà confiée à cet agent.');
      }
      const previousAgent = database.users.find((item) => item.id === visit.agent_id);
      const property = database.properties.find((item) => item.id === visit.property_id);
      const tenant = database.users.find((item) => item.id === visit.user_id);

      visit.agent_id = newAgentId;
      visit.updated_at = new Date().toISOString();
      const cleanNote = note?.trim();
      if (cleanNote) visit.agent_note = cleanNote;

      const previousAgentLabel = previousAgent ? fullName(previousAgent) : 'l’agent précédent';
      recordActivity(database, {
        actor_id: actor.id,
        actor_name: fullName(actor),
        actor_role: actor.role,
        action: 'visit.reassigned',
        entity_type: 'visit',
        entity_id: visit.id,
        description: `${fullName(actor)} a réaffecté la visite de ${tenant ? fullName(tenant) : 'le locataire'} pour « ${property?.title ?? 'un logement'} » de ${previousAgentLabel} à ${fullName(newAgent)}.${cleanNote ? ` Note : ${cleanNote}` : ''}`,
        metadata: {
          agent_id: newAgentId,
          previous_agent_id: previousAgent?.id ?? null,
          user_id: visit.user_id,
          reference: visit.reference,
        },
      });

      return clone(visit);
    });
  },
};
