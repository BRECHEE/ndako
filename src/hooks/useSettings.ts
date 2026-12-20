import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { settingsService, type SettingsInput } from '@/services/api/settingsService';
import type { User } from '@/types/user';

export const settingsKeys = {
  all: ['settings'] as const,
};

export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => settingsService.get(),
    staleTime: 60_000,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { actor: User; input: SettingsInput }) =>
      settingsService.update(variables.actor, variables.input),
    onSuccess: (settings) => {
      queryClient.setQueryData(settingsKeys.all, settings);
      void queryClient.invalidateQueries({ queryKey: ['activity'] });
    },
  });
}

export function useResetDemoData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => settingsService.resetDemoData(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
