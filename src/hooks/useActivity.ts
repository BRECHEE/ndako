import { useQuery } from '@tanstack/react-query';
import { activityService, type ActivityFilters } from '@/services/api/activityService';

export const activityKeys = {
  all: ['activity'] as const,
  list: (filters: ActivityFilters) => ['activity', filters] as const,
};

export function useActivity(filters: ActivityFilters = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: activityKeys.list(filters),
    queryFn: () => activityService.list(filters),
    enabled: options.enabled ?? true,
  });
}
