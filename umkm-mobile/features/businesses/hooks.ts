import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { repository } from '../../lib/repository';
import { useAuthStore } from '../../stores/useAuthStore';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type {
  Business,
  CreateBusinessInput,
  UpdateBusinessInput,
} from '../../types/domain';

export function useBusinessesQuery() {
  const token = useAuthStore((state) => state.token);

  return useQuery({
    queryKey: queryKeys.businesses.all,
    queryFn: () => repository.businesses.list(),
    enabled: Boolean(token),
  });
}

export function useBusinessDetailQuery(businessId: string | null | undefined) {
  const token = useAuthStore((state) => state.token);
  const resolvedId = businessId ?? '';

  return useQuery({
    queryKey: queryKeys.businesses.detail(resolvedId),
    queryFn: () => repository.businesses.getById(resolvedId),
    enabled: Boolean(token && resolvedId),
  });
}

export function useActiveBusiness() {
  const activeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const setActiveBusinessId = useBusinessStore((state) => state.setActiveBusinessId);
  const businessesQuery = useBusinessesQuery();

  const activeBusiness = useMemo(() => {
    const list = businessesQuery.data ?? [];
    if (list.length === 0) {
      return null;
    }
    if (activeBusinessId) {
      const matched = list.find((item) => item.id === activeBusinessId);
      if (matched) {
        return matched;
      }
    }
    return list[0];
  }, [businessesQuery.data, activeBusinessId]);

  return {
    businesses: businessesQuery.data ?? [],
    activeBusiness,
    activeBusinessId: activeBusiness?.id ?? activeBusinessId,
    isLoading: businessesQuery.isLoading,
    isFetching: businessesQuery.isFetching,
    error: businessesQuery.error,
    setActiveBusinessId,
  };
}

export function useCreateBusinessMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateBusinessInput) => repository.businesses.create(input),
    onSuccess: async (createdBusiness) => {
      queryClient.setQueryData<Business[]>(queryKeys.businesses.all, (prev) => {
        if (!prev) {
          return [createdBusiness];
        }
        const exists = prev.some((item) => item.id === createdBusiness.id);
        return exists ? prev : [...prev, createdBusiness];
      });
      await useBusinessStore.getState().setActiveBusinessId(createdBusiness.id);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.businesses.all,
      });
    },
  });
}

export function useUpdateBusinessMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      businessId,
      input,
    }: {
      businessId: string;
      input: UpdateBusinessInput;
    }) => repository.businesses.update(businessId, input),
    onSuccess: async (updatedBusiness) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.businesses.all,
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.businesses.detail(updatedBusiness.id),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(updatedBusiness.id),
        }),
      ]);
    },
  });
}

export function useDeleteBusinessMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (businessId: string) => repository.businesses.remove(businessId),
    onSuccess: async (_data, deletedBusinessId) => {
      queryClient.removeQueries({
        queryKey: queryKeys.businesses.detail(deletedBusinessId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.analytics.allForBusiness(deletedBusinessId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.transactions.allForBusiness(deletedBusinessId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.products.allForBusiness(deletedBusinessId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.chat.allForBusiness(deletedBusinessId),
      });

      const remaining = await repository.businesses.list();
      queryClient.setQueryData<Business[]>(queryKeys.businesses.all, remaining);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.businesses.all,
      });

      const currentActiveId = useBusinessStore.getState().activeBusinessId;

      if (currentActiveId === deletedBusinessId) {
        const nextId = remaining[0]?.id ?? null;
        await useBusinessStore.getState().setActiveBusinessId(nextId);
      }
    },
  });
}

export const useBusinesses = useBusinessesQuery;
export const useCreateBusiness = useCreateBusinessMutation;
export const useUpdateBusiness = useUpdateBusinessMutation;
export const useDeleteBusiness = useDeleteBusinessMutation;
