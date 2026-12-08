import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { repository } from '../../lib/repository';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type {
  BepSimulationInput,
  CreateProductInput,
  UpdateProductInput,
} from '../../types/domain';

function requireTargetBusinessId(businessId: string | null | undefined): string {
  if (!businessId || businessId.trim().length === 0) {
    throw new Error('Pilih profil UMKM aktif terlebih dahulu.');
  }
  return businessId;
}

export function useProductsQuery(businessId?: string | null) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;
  const safeId = resolvedId ?? '';

  return useQuery({
    queryKey: queryKeys.products.list(safeId),
    queryFn: () => repository.products.list(safeId),
    enabled: Boolean(safeId),
  });
}

export function useCreateProductMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: (input: CreateProductInput) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.products.create(targetId, input);
    },
    onSuccess: async (createdProduct) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.products.allForBusiness(createdProduct.businessId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(createdProduct.businessId),
        }),
      ]);
    },
  });
}

export function useUpdateProductMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: ({
      productId,
      input,
    }: {
      productId: string;
      input: UpdateProductInput;
    }) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.products.update(targetId, productId, input);
    },
    onSuccess: async (updatedProduct) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.products.allForBusiness(updatedProduct.businessId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(updatedProduct.businessId),
        }),
      ]);
    },
  });
}

export function useDeleteProductMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: async (productId: string) => {
      const targetId = requireTargetBusinessId(resolvedId);
      await repository.products.remove(targetId, productId);
      return targetId;
    },
    onSuccess: async (targetBusinessId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.products.allForBusiness(targetBusinessId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(targetBusinessId),
        }),
      ]);
    },
  });
}

export function useSimulateBepMutation(businessId?: string | null) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: (input: BepSimulationInput) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.analytics.simulateBep(targetId, input);
    },
  });
}
