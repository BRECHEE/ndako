import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { visitService } from '@/services/api/visitService';
import type { VisitFilters, VisitInput, VisitStatusUpdate } from '@/types/visit';
import type { User } from '@/types/user';

export const visitKeys = {
  all: ['visits'] as const,
  list: (filters: VisitFilters) => ['visits', filters] as const,
};

export function useVisits(filters: VisitFilters = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: visitKeys.list(filters),
    queryFn: () => visitService.list(filters),
    enabled: options.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}

function invalidateVisits(queryClient: ReturnType<typeof useQueryClient>): void {
  void queryClient.invalidateQueries({ queryKey: visitKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['activity'] });
}

export function useCreateVisit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; input: VisitInput }) =>
      visitService.create(variables.actor, variables.input),
    onSuccess: () => invalidateVisits(queryClient),
  });
}

export function useUpdateVisitStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { visitId: string; actor: User; update: VisitStatusUpdate }) =>
      visitService.updateStatus(variables.visitId, variables.actor, variables.update),
    onSuccess: () => invalidateVisits(queryClient),
  });
}

export function useReassignVisit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: {
      visitId: string;
      actor: User;
      newAgentId: string;
      note?: string;
    }) => visitService.reassign(variables.visitId, variables.actor, variables.newAgentId, variables.note),
    onSuccess: () => invalidateVisits(queryClient),
  });
}
