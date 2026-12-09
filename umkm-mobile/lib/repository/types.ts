import type {
  AiFeedback,
  AnalyticsPeriod,
  AuthSession,
  BepSimulationInput,
  BepSimulationResult,
  Business,
  ChatMessage,
  ChatSession,
  CreateBusinessInput,
  CreateProductInput,
  CreateTransactionInput,
  FinancialSummary,
  LoginInput,
  PaginatedResult,
  ProactiveInsight,
  Product,
  RegisterInput,
  SendChatMessageInput,
  SendChatMessageResponse,
  SubmitAiFeedbackInput,
  Transaction,
  TransactionFilter,
  UpdateBusinessInput,
  UpdateProductInput,
  UpdateTransactionInput,
  User,
} from '../../types/domain';

export interface AuthRepository {
  register(input: RegisterInput): Promise<AuthSession>;
  login(input: LoginInput): Promise<AuthSession>;
  loginDemo(): Promise<AuthSession>;
  me(): Promise<User>;
  logout(): Promise<void>;
}

export interface BusinessesRepository {
  list(): Promise<Business[]>;
  getById(businessId: string): Promise<Business>;
  create(input: CreateBusinessInput): Promise<Business>;
  update(businessId: string, input: UpdateBusinessInput): Promise<Business>;
  remove(businessId: string): Promise<void>;
}

export interface ProductsRepository {
  list(businessId: string): Promise<Product[]>;
  getById(businessId: string, productId: string): Promise<Product>;
  create(businessId: string, input: CreateProductInput): Promise<Product>;
  update(
    businessId: string,
    productId: string,
    input: UpdateProductInput
  ): Promise<Product>;
  remove(businessId: string, productId: string): Promise<void>;
}

export interface TransactionsRepository {
  list(
    businessId: string,
    filter?: TransactionFilter
  ): Promise<PaginatedResult<Transaction>>;
  getById(businessId: string, transactionId: string): Promise<Transaction>;
  create(businessId: string, input: CreateTransactionInput): Promise<Transaction>;
  update(
    businessId: string,
    transactionId: string,
    input: UpdateTransactionInput
  ): Promise<Transaction>;
  remove(businessId: string, transactionId: string): Promise<void>;
}

export interface AnalyticsRepository {
  getSummary(
    businessId: string,
    period: AnalyticsPeriod,
    referenceDate?: Date
  ): Promise<FinancialSummary>;
  getInsights(
    businessId: string,
    period: AnalyticsPeriod,
    referenceDate?: Date
  ): Promise<ProactiveInsight[]>;
  simulateBep(
    businessId: string,
    input: BepSimulationInput
  ): Promise<BepSimulationResult>;
}

export interface ChatbotRepository {
  listSessions(businessId: string): Promise<ChatSession[]>;
  createSession(businessId: string, title?: string): Promise<ChatSession>;
  removeSession(businessId: string, sessionId: string): Promise<void>;
  listMessages(businessId: string, sessionId: string): Promise<ChatMessage[]>;
  sendMessage(
    businessId: string,
    input: SendChatMessageInput
  ): Promise<SendChatMessageResponse>;
  submitFeedback(
    businessId: string,
    messageId: string,
    input: SubmitAiFeedbackInput
  ): Promise<AiFeedback>;
}

export interface AppRepository {
  auth: AuthRepository;
  businesses: BusinessesRepository;
  products: ProductsRepository;
  transactions: TransactionsRepository;
  analytics: AnalyticsRepository;
  chatbot: ChatbotRepository;
}
