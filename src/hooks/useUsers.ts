import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userService, type UserListFilters } from '@/services/api/userService';
import type { AgentInput, User } from '@/types/user';

export const userKeys = {
  all: ['users'] as const,
  list: (filters: UserListFilters) => ['users', 'list', filters] as const,
};

export function useUsers(filters: UserListFilters = {}, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => userService.list(filters),
    enabled: options.enabled ?? true,
  });
}

function invalidateUsers(queryClient: ReturnType<typeof useQueryClient>): void {
  void queryClient.invalidateQueries({ queryKey: userKeys.all });
  void queryClient.invalidateQueries({ queryKey: ['visits'] });
  void queryClient.invalidateQueries({ queryKey: ['activity'] });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; input: AgentInput }) =>
      userService.createAgent(variables.actor, variables.input),
    onSuccess: () => invalidateUsers(queryClient),
  });
}

export function useSetUserActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; userId: string; isActive: boolean }) =>
      userService.setActive(variables.actor, variables.userId, variables.isActive),
    onSuccess: () => invalidateUsers(queryClient),
  });
}
