import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { repository } from '../../lib/repository';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type {
  CreateTransactionInput,
  TransactionFilter,
  UpdateTransactionInput,
} from '../../types/domain';

function requireTargetBusinessId(businessId: string | null | undefined): string {
  if (!businessId || businessId.trim().length === 0) {
    throw new Error('Pilih profil UMKM aktif terlebih dahulu.');
  }
  return businessId;
}

export function useTransactionsQuery(
  businessId?: string | null,
  filter?: TransactionFilter
) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;
  const safeId = resolvedId ?? '';

  return useQuery({
    queryKey: queryKeys.transactions.list(safeId, filter),
    queryFn: () => repository.transactions.list(safeId, filter),
    enabled: Boolean(safeId),
  });
}

export function useCreateTransactionMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: (input: CreateTransactionInput) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.transactions.create(targetId, input);
    },
    onSuccess: async (createdTx) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.transactions.allForBusiness(createdTx.businessId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(createdTx.businessId),
        }),
      ]);
    },
  });
}

export function useUpdateTransactionMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: ({
      transactionId,
      input,
    }: {
      transactionId: string;
      input: UpdateTransactionInput;
    }) => {
      const targetId = requireTargetBusinessId(resolvedId);
      return repository.transactions.update(targetId, transactionId, input);
    },
    onSuccess: async (updatedTx) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.transactions.allForBusiness(updatedTx.businessId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(updatedTx.businessId),
        }),
      ]);
    },
  });
}

export function useDeleteTransactionMutation(businessId?: string | null) {
  const queryClient = useQueryClient();
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;

  return useMutation({
    mutationFn: async (transactionId: string) => {
      const targetId = requireTargetBusinessId(resolvedId);
      await repository.transactions.remove(targetId, transactionId);
      return targetId;
    },
    onSuccess: async (targetBusinessId) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: queryKeys.transactions.allForBusiness(targetBusinessId),
        }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.analytics.allForBusiness(targetBusinessId),
        }),
      ]);
    },
  });
}
