export type BusinessCategory = 'FNB' | 'RETAIL' | 'SERVICE' | 'OTHER';

export type BusinessStage = 'STARTING' | 'GROWING_MESSY' | 'SCALING_PROFIT';

export type TransactionType = 'INCOME' | 'EXPENSE';

export type AnalyticsPeriod = 'day' | 'week' | 'month';

export type AiFeedbackRating = 'HELPFUL' | 'NOT_HELPFUL';

export type ChatMessageRole = 'user' | 'assistant';

export type InsightSeverity = 'info' | 'positive' | 'warning' | 'danger';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  user: User;
  token: string;
}

export interface Business {
  id: string;
  userId: string;
  name: string;
  category: BusinessCategory;
  businessStage?: BusinessStage;
  initialCapital: number;
  monthlyFixedCost: number;
  monthlyRevenueTarget: number;
  createdAt: string;
  updatedAt: string;
}

export interface HppComponent {
  id: string;
  productId: string;
  name: string;
  costAmount: number;
  unitNote?: string | null;
}

export interface Product {
  id: string;
  businessId: string;
  name: string;
  sku?: string | null;
  sellingPrice: number;
  hppPerUnit: number;
  grossProfitPerUnit: number;
  marginPercent: number;
  components: HppComponent[];
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  businessId: string;
  type: TransactionType;
  category: string;
  amount: number;
  note: string;
  transactionDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionFilter {
  type?: TransactionType;
  category?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface AiFeedback {
  id: string;
  messageId: string;
  rating: AiFeedbackRating;
  comment?: string | null;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  businessId: string;
  title: string;
  summary?: string | null;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: ChatMessageRole;
  content: string;
  feedback?: AiFeedback | null;
  createdAt: string;
}

export interface ProactiveInsight {
  id: string;
  businessId: string;
  period: AnalyticsPeriod;
  title: string;
  message: string;
  severity: InsightSeverity;
  suggestedPrompt: string;
  metricLabel?: string;
  metricValue?: string;
  generatedAt: string;
}

export interface ExpenseCategoryBreakdown {
  category: string;
  totalAmount: number;
  percentage: number;
  transactionCount: number;
}

export interface PeriodComparison {
  previousPeriodStart: string;
  previousPeriodEnd: string;
  previousRevenue: number;
  previousExpense: number;
  previousNetProfit: number;
  revenueChangePercent: number;
  expenseChangePercent: number;
  netProfitChangePercent: number;
  hasPreviousData: boolean;
}

export interface FinancialSummary {
  period: AnalyticsPeriod;
  periodStart: string;
  periodEnd: string;
  totalRevenue: number;
  totalExpense: number;
  netProfit: number;
  netMarginPercent: number;
  cashflow: number;
  incomeCount: number;
  expenseCount: number;
  transactionCount: number;
  comparison: PeriodComparison;
  expenseBreakdown: ExpenseCategoryBreakdown[];
}

export interface BepSimulationResult {
  monthlyFixedCost: number;
  sellingPrice: number;
  hppPerUnit: number;
  contributionMarginPerUnit: number;
  contributionMarginRatio: number;
  bepUnits: number;
  bepRevenue: number;
  isProfitable: boolean;
}

// ============================================================================
// DTO Inputs
// ============================================================================

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface CreateBusinessInput {
  name: string;
  category: BusinessCategory;
  businessStage?: BusinessStage;
  initialCapital?: number;
  monthlyFixedCost?: number;
  monthlyRevenueTarget?: number;
}

export interface UpdateBusinessInput {
  name?: string;
  category?: BusinessCategory;
  businessStage?: BusinessStage;
  initialCapital?: number;
  monthlyFixedCost?: number;
  monthlyRevenueTarget?: number;
}

export interface HppComponentInput {
  id?: string;
  name: string;
  costAmount: number;
  unitNote?: string | null;
}

export interface CreateProductInput {
  name: string;
  sku?: string | null;
  sellingPrice: number;
  components: HppComponentInput[];
}

export interface UpdateProductInput {
  name?: string;
  sku?: string | null;
  sellingPrice?: number;
  components?: HppComponentInput[];
}

export interface CreateTransactionInput {
  type: TransactionType;
  category: string;
  amount: number;
  note?: string;
  transactionDate: string;
}

export interface UpdateTransactionInput {
  type?: TransactionType;
  category?: string;
  amount?: number;
  note?: string;
  transactionDate?: string;
}

export interface SendChatMessageInput {
  sessionId: string;
  content: string;
}

export interface SendChatMessageResponse {
  session: ChatSession;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface SubmitAiFeedbackInput {
  rating: AiFeedbackRating;
  comment?: string;
}

export interface BepSimulationInput {
  monthlyFixedCost: number;
  sellingPrice: number;
  hppPerUnit: number;
}
