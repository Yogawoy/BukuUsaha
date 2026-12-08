import type { AnalyticsPeriod, TransactionFilter } from '../types/domain';

function normalizeTransactionFilter(filter?: TransactionFilter) {
  if (!filter) {
    return {} as const;
  }
  return {
    type: filter.type ?? null,
    category: filter.category?.trim() ?? null,
    search: filter.search?.trim().toLowerCase() ?? null,
    startDate: filter.startDate ?? null,
    endDate: filter.endDate ?? null,
    page: filter.page ?? 1,
    limit: filter.limit ?? 20,
  } as const;
}

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  businesses: {
    all: ['businesses'] as const,
    detail: (businessId: string) => ['businesses', businessId] as const,
  },
  analytics: {
    allForBusiness: (businessId: string) => ['analytics', businessId] as const,
    summary: (businessId: string, period: AnalyticsPeriod) =>
      ['analytics', businessId, 'summary', period] as const,
    insights: (businessId: string, period: AnalyticsPeriod) =>
      ['analytics', businessId, 'insights', period] as const,
  },
  transactions: {
    allForBusiness: (businessId: string) => ['transactions', businessId] as const,
    list: (businessId: string, filter?: TransactionFilter) =>
      ['transactions', businessId, 'list', normalizeTransactionFilter(filter)] as const,
  },
  products: {
    allForBusiness: (businessId: string) => ['products', businessId] as const,
    list: (businessId: string) => ['products', businessId, 'list'] as const,
  },
  chat: {
    allForBusiness: (businessId: string) => ['chat', businessId] as const,
    sessions: (businessId: string) => ['chat', businessId, 'sessions'] as const,
    messages: (businessId: string, sessionId: string) =>
      ['chat', businessId, 'sessions', sessionId, 'messages'] as const,
  },
} as const;
