/** Service du journal d'activité (traçabilité des décisions). Endpoint prévu : GET /activity-logs. */

import type { ActivityLog } from '@/types/common';
import { apiClient, USE_MOCK_API } from './apiClient';
import { clone, readDb, simulateLatency } from '@/services/mock/mockDatabase';

export interface ActivityFilters {
  /** Filtre sur l'auteur de l'action. */
  actor_id?: string;
  /** Filtre sur les actions liées à un agent (auteur OU annonce/visite gérée). */
  agent_id?: string;
  entity_type?: ActivityLog['entity_type'];
  limit?: number;
}

export const activityService = {
  async list(filters: ActivityFilters = {}): Promise<ActivityLog[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<ActivityLog[]>('/activity-logs', { params: { ...filters } });
    }
    await simulateLatency(140, 280);
    let logs = [...readDb().activity];
    if (filters.actor_id) {
      logs = logs.filter((item) => item.actor_id === filters.actor_id);
    }
    if (filters.agent_id) {
      const agentId = filters.agent_id;
      logs = logs.filter(
        (item) => item.actor_id === agentId || item.metadata?.agent_id === agentId,
      );
    }
    if (filters.entity_type) {
      logs = logs.filter((item) => item.entity_type === filters.entity_type);
    }
    logs.sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (filters.limit) logs = logs.slice(0, filters.limit);
    return logs.map(clone);
  },
};
