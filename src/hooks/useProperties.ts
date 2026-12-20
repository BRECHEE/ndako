import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { propertyService } from '@/services/api/propertyService';
import type {
  AvailabilityStatus,
  ManagementPropertyFilters,
  Property,
  PropertyInput,
  PublicPropertyFilters,
} from '@/types/property';
import type { User } from '@/types/user';

export const propertyKeys = {
  all: ['properties'] as const,
  publicList: (filters: PublicPropertyFilters) => ['properties', 'public', filters] as const,
  publicDetail: (id: string) => ['properties', 'public-detail', id] as const,
  manageList: (filters: ManagementPropertyFilters) => ['properties', 'manage', filters] as const,
  detail: (id: string) => ['properties', 'detail', id] as const,
};

/** Invalide toutes les données potentiellement impactées par une annonce. */
export function invalidatePropertyQueries(queryClient: QueryClient): void {
  void queryClient.invalidateQueries({ queryKey: ['properties'] });
  void queryClient.invalidateQueries({ queryKey: ['neighborhoods'] });
  void queryClient.invalidateQueries({ queryKey: ['visits'] });
  void queryClient.invalidateQueries({ queryKey: ['activity'] });
}

export function usePublicProperties(filters: PublicPropertyFilters) {
  return useQuery({
    queryKey: propertyKeys.publicList(filters),
    queryFn: () => propertyService.listPublic(filters),
    placeholderData: keepPreviousData,
  });
}

export function usePublicProperty(id: string | undefined) {
  return useQuery({
    queryKey: propertyKeys.publicDetail(id ?? ''),
    queryFn: async () => (id ? propertyService.getPublicById(id) : null),
    enabled: Boolean(id),
  });
}

export function useManagedProperties(
  filters: ManagementPropertyFilters,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: propertyKeys.manageList(filters),
    queryFn: () => propertyService.listForManagement(filters),
    enabled: options.enabled ?? true,
    placeholderData: keepPreviousData,
  });
}

export function useProperty(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: propertyKeys.detail(id ?? ''),
    queryFn: async () => (id ? propertyService.getById(id) : null),
    enabled: Boolean(id) && enabled,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { agentId: string; input: PropertyInput }) =>
      propertyService.create(variables.agentId, variables.input),
    onSuccess: () => invalidatePropertyQueries(queryClient),
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { propertyId: string; actor: User; input: PropertyInput }) =>
      propertyService.update(variables.propertyId, variables.actor, variables.input),
    onSuccess: (property) => {
      queryClient.setQueryData(propertyKeys.detail(property.id), property);
      invalidatePropertyQueries(queryClient);
    },
  });
}

export function useSubmitProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { propertyId: string; actor: User }) =>
      propertyService.submitForValidation(variables.propertyId, variables.actor),
    onSuccess: (property) => {
      queryClient.setQueryData(propertyKeys.detail(property.id), property);
      invalidatePropertyQueries(queryClient);
    },
  });
}

export function useApproveProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { propertyId: string; actor: User; note?: string }) =>
      propertyService.approve(variables.propertyId, variables.actor, variables.note),
    onSuccess: () => invalidatePropertyQueries(queryClient),
  });
}

export function useRejectProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: { propertyId: string; actor: User; reason: string }) =>
      propertyService.reject(variables.propertyId, variables.actor, variables.reason),
    onSuccess: () => invalidatePropertyQueries(queryClient),
  });
}

export interface AvailabilityChangeVariables {
  propertyId: string;
  actor: User;
  status: AvailabilityStatus;
  note?: string;
}

export function useChangeAvailability() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: AvailabilityChangeVariables) =>
      propertyService.changeAvailability(
        variables.propertyId,
        variables.actor,
        variables.status,
        variables.note,
      ),
    onSuccess: (property: Property) => {
      queryClient.setQueryData(propertyKeys.detail(property.id), property);
      invalidatePropertyQueries(queryClient);
    },
  });
}
