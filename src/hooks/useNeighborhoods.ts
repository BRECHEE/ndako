import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { neighborhoodService } from '@/services/api/neighborhoodService';
import type { NeighborhoodInput } from '@/types/neighborhood';
import type { User } from '@/types/user';

export const neighborhoodKeys = {
  all: ['neighborhoods'] as const,
};

export function useNeighborhoods() {
  return useQuery({
    queryKey: neighborhoodKeys.all,
    queryFn: () => neighborhoodService.list(),
  });
}

function invalidateNeighborhoods(queryClient: ReturnType<typeof useQueryClient>): void {
  void queryClient.invalidateQueries({ queryKey: neighborhoodKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['properties'] });
  void queryClient.invalidateQueries({ queryKey: ['activity'] });
}

export function useCreateNeighborhood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; input: NeighborhoodInput }) =>
      neighborhoodService.create(variables.actor, variables.input),
    onSuccess: () => invalidateNeighborhoods(queryClient),
  });
}

export function useUpdateNeighborhood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; id: string; input: NeighborhoodInput }) =>
      neighborhoodService.update(variables.actor, variables.id, variables.input),
    onSuccess: () => invalidateNeighborhoods(queryClient),
  });
}

export function useDeleteNeighborhood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; id: string }) =>
      neighborhoodService.remove(variables.actor, variables.id),
    onSuccess: () => invalidateNeighborhoods(queryClient),
  });
}
