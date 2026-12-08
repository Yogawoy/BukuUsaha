import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { repository } from '../../lib/repository';
import { useBusinessStore } from '../../stores/useBusinessStore';
import type { AnalyticsPeriod } from '../../types/domain';

export function useFinancialSummaryQuery(
  period: AnalyticsPeriod,
  businessId?: string | null
) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;
  const safeId = resolvedId ?? '';

  return useQuery({
    queryKey: queryKeys.analytics.summary(safeId, period),
    queryFn: () => repository.analytics.getSummary(safeId, period),
    enabled: Boolean(safeId),
  });
}

export function useProactiveInsightsQuery(
  period: AnalyticsPeriod,
  businessId?: string | null
) {
  const storeBusinessId = useBusinessStore((state) => state.activeBusinessId);
  const resolvedId = businessId !== undefined ? businessId : storeBusinessId;
  const safeId = resolvedId ?? '';

  return useQuery({
    queryKey: queryKeys.analytics.insights(safeId, period),
    queryFn: () => repository.analytics.getInsights(safeId, period),
    enabled: Boolean(safeId),
  });
}
