import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../../stores/useAuthStore';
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
  HppComponent,
  HppComponentInput,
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
import {
  calculateBep,
  calculateFinancialSummary,
  calculateHpp,
  calculateProductMargin,
  calculateRecommendedPrice,
  generateDeterministicInsights,
} from '../calculations';
import { formatIDR, formatPercent } from '../format';
import type { AppRepository } from './types';

const LOCAL_DB_STORAGE_KEY = 'bukuusaha.local_db.v1';

export type RepositoryErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'CONFLICT';

export class RepositoryError extends Error {
  readonly code: RepositoryErrorCode;
  readonly status: number;

  constructor(code: RepositoryErrorCode, message: string, status: number) {
    super(message);
    this.name = 'RepositoryError';
    this.code = code;
    this.status = status;
  }
}

interface StoredUserRecord extends User {
  passwordDigest: string;
}

interface LocalDatabaseSchema {
  version: 1;
  demoSeedClearedV2?: boolean;
  users: StoredUserRecord[];
  businesses: Business[];
  products: Product[];
  transactions: Transaction[];
  chatSessions: ChatSession[];
  chatMessages: ChatMessage[];
}

function createEmptyDatabase(): LocalDatabaseSchema {
  return {
    version: 1,
    demoSeedClearedV2: true,
    users: [],
    businesses: [],
    products: [],
    transactions: [],
    chatSessions: [],
    chatMessages: [],
  };
}

function purgeUserOperationalData(db: LocalDatabaseSchema, userId: string): void {
  const userBizIds = new Set(
    db.businesses.filter((b) => b.userId === userId).map((b) => b.id)
  );
  if (userBizIds.size === 0) {
    return;
  }
  const removedSessionIds = new Set(
    db.chatSessions
      .filter((s) => userBizIds.has(s.businessId))
      .map((s) => s.id)
  );
  db.businesses = db.businesses.filter((b) => !userBizIds.has(b.id));
  db.products = db.products.filter((p) => !userBizIds.has(p.businessId));
  db.transactions = db.transactions.filter(
    (t) => !userBizIds.has(t.businessId)
  );
  db.chatSessions = db.chatSessions.filter(
    (s) => !userBizIds.has(s.businessId)
  );
  db.chatMessages = db.chatMessages.filter(
    (m) => !removedSessionIds.has(m.sessionId)
  );
}

let memoryDbCache: LocalDatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function generateId(prefix: string): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${timestamp}_${randomPart}`;
}

/**
 * Deterministic local password digest for offline mock repository.
 * shortcut: non-cryptographic FNV-1a digest for local AsyncStorage mock only, replaced by bcryptjs on Express backend in Stage 10/18.
 */
function hashPasswordLocal(email: string, password: string): string {
  const input = `bukuusaha:${email.toLowerCase().trim()}:${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `fnv1a_${(h1 >>> 0).toString(16)}_${(h2 >>> 0).toString(16)}`;
}

function createLocalToken(userId: string): string {
  return `local_jwt.${userId}.${Date.now().toString(36)}`;
}

function extractUserIdFromToken(token: string | null): string | null {
  if (!token || !token.startsWith('local_jwt.')) {
    return null;
  }
  const parts = token.split('.');
  return parts.length >= 3 && parts[1] ? parts[1] : null;
}

function toPublicUser(record: StoredUserRecord): User {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function toSafeMoneyInt(value: number | undefined, fallback: number = 0): number {
  if (value === undefined || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(0, Math.round(value));
}

async function readDb(): Promise<LocalDatabaseSchema> {
  if (memoryDbCache) {
    return memoryDbCache;
  }

  try {
    const raw = await AsyncStorage.getItem(LOCAL_DB_STORAGE_KEY);
    if (!raw) {
      memoryDbCache = createEmptyDatabase();
      return memoryDbCache;
    }

    const parsed = JSON.parse(raw) as Partial<LocalDatabaseSchema>;
    const hydratedDb: LocalDatabaseSchema = {
      version: 1,
      demoSeedClearedV2: Boolean(parsed.demoSeedClearedV2),
      users: Array.isArray(parsed.users) ? parsed.users : [],
      businesses: Array.isArray(parsed.businesses) ? parsed.businesses : [],
      products: Array.isArray(parsed.products) ? parsed.products : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      chatSessions: Array.isArray(parsed.chatSessions) ? parsed.chatSessions : [],
      chatMessages: Array.isArray(parsed.chatMessages) ? parsed.chatMessages : [],
    };

    if (!hydratedDb.demoSeedClearedV2) {
      const legacyDemoUser = hydratedDb.users.find(
        (u) => u.email === 'demo@bukuusaha.id'
      );
      if (legacyDemoUser) {
        purgeUserOperationalData(hydratedDb, legacyDemoUser.id);
      }
      hydratedDb.demoSeedClearedV2 = true;
      await AsyncStorage.setItem(
        LOCAL_DB_STORAGE_KEY,
        JSON.stringify(hydratedDb)
      );
    }

    memoryDbCache = hydratedDb;
    return memoryDbCache;
  } catch {
    memoryDbCache = createEmptyDatabase();
    return memoryDbCache;
  }
}

async function mutateDb<T>(
  mutator: (db: LocalDatabaseSchema) => T | Promise<T>
): Promise<T> {
  let result!: T;
  let caughtError: unknown = null;

  const task = writeQueue.then(async () => {
    const db = await readDb();
    try {
      result = await mutator(db);
      await AsyncStorage.setItem(LOCAL_DB_STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      caughtError = err;
    }
  });

  writeQueue = task.catch(() => {});
  await task;

  if (caughtError) {
    throw caughtError;
  }

  return result;
}

function requireAuthenticatedUser(db: LocalDatabaseSchema): StoredUserRecord {
  const { user, token } = useAuthStore.getState();
  const tokenUserId = extractUserIdFromToken(token);
  const candidateId = tokenUserId ?? user?.id ?? null;

  if (!token || !candidateId) {
    throw new RepositoryError(
      'UNAUTHORIZED',
      'Sesi login tidak ditemukan. Silakan masuk kembali.',
      401
    );
  }

  const found = db.users.find((u) => u.id === candidateId);
  if (!found) {
    throw new RepositoryError(
      'UNAUTHORIZED',
      'Akun pengguna tidak valid atau sesi telah berakhir.',
      401
    );
  }

  return found;
}

function requireOwnedBusiness(
  db: LocalDatabaseSchema,
  businessId: string
): { user: StoredUserRecord; business: Business } {
  const user = requireAuthenticatedUser(db);
  if (!businessId || businessId.trim().length === 0) {
    throw new RepositoryError(
      'VALIDATION_ERROR',
      'Parameter businessId wajib disertakan.',
      400
    );
  }

  const business = db.businesses.find((b) => b.id === businessId);
  if (!business) {
    throw new RepositoryError('NOT_FOUND', 'Profil UMKM tidak ditemukan.', 404);
  }

  if (business.userId !== user.id) {
    throw new RepositoryError(
      'FORBIDDEN',
      'Anda tidak memiliki akses ke profil UMKM ini.',
      403
    );
  }

  return { user, business };
}

function buildHppComponents(
  productId: string,
  inputs: HppComponentInput[]
): HppComponent[] {
  return inputs
    .filter((item) => item.name.trim().length > 0)
    .map((item) => ({
      id: item.id && item.id.trim().length > 0 ? item.id : generateId('hpp'),
      productId,
      name: item.name.trim(),
      costAmount: toSafeMoneyInt(item.costAmount, 0),
      unitNote: item.unitNote?.trim() || null,
    }));
}

function buildDeterministicAssistantReply(
  business: Business,
  products: Product[],
  transactions: Transaction[],
  userMessageContent: string
): string {
  const promptLower = userMessageContent.toLowerCase();
  const monthSummary = calculateFinancialSummary(transactions, 'month');
  const sortedProducts = [...products].sort((a, b) => b.marginPercent - a.marginPercent);

  // 1. Cold-Start when both transactions and products are empty
  if (transactions.length === 0 && products.length === 0) {
    const dailyTarget =
      business.monthlyRevenueTarget > 0
        ? Math.ceil(business.monthlyRevenueTarget / 30)
        : 0;
    const stageAction =
      business.businessStage === 'GROWING_MESSY'
        ? 'Langkah pertama yang disarankan: buka menu Transaksi dan mulai catat pemasukan serta pengeluaran hari ini agar kas usaha langsung terpisah dari uang pribadi.'
        : business.businessStage === 'SCALING_PROFIT'
          ? 'Langkah pertama yang disarankan: masukkan daftar produk Anda di menu Kalkulator HPP untuk mengaudit produk dengan margin tertinggi dan terendah sebelum menyusun strategi profit.'
          : 'Langkah pertama yang disarankan: buka menu Kalkulator untuk menghitung HPP produk pertama dan simulasi harga jual yang aman.';

    const targetNote =
      business.monthlyRevenueTarget > 0
        ? `Target penjualan tercatat ${formatIDR(business.monthlyRevenueTarget)}/bulan (setara ${formatIDR(dailyTarget)}/hari)${
            business.monthlyFixedCost > 0
              ? ` dengan biaya tetap ${formatIDR(business.monthlyFixedCost)}/bulan`
              : ''
          }.`
        : business.monthlyFixedCost > 0
          ? `Biaya tetap bulanan tercatat ${formatIDR(business.monthlyFixedCost)}.`
          : 'Anda juga dapat mengatur target penjualan bulanan kapan saja dari menu Profil.';

    const lines = [
      `Data operasional untuk ${business.name} masih dalam tahap awal (0 transaksi dan 0 produk HPP).`,
      targetNote,
      stageAction,
    ];
    return lines.join('\n\n');
  }

  // 2. Price / Cost Change Simulation
  const isSimulationIntent =
    promptLower.includes('simulasi') ||
    promptLower.includes('kenaikan') ||
    promptLower.includes('bahan baku') ||
    promptLower.includes('naik');

  if (isSimulationIntent && sortedProducts.length > 0) {
    const matchedProduct =
      sortedProducts.find((p) => promptLower.includes(p.name.toLowerCase())) ??
      sortedProducts[0];

    const percentMatch = userMessageContent.match(/(\d+(?:[.,]\d+)?)\s*%/);
    const parsedPct = percentMatch
      ? Number.parseFloat(percentMatch[1].replace(',', '.'))
      : 15;
    const changePct =
      Number.isFinite(parsedPct) && parsedPct > 0 && parsedPct < 500 ? parsedPct : 15;

    const simulatedHpp = Math.round(matchedProduct.hppPerUnit * (1 + changePct / 100));
    const simulatedMargin = calculateProductMargin(
      matchedProduct.sellingPrice,
      simulatedHpp
    );
    const currentBep = calculateBep(
      business.monthlyFixedCost,
      matchedProduct.sellingPrice,
      matchedProduct.hppPerUnit
    );
    const simulatedBep = calculateBep(
      business.monthlyFixedCost,
      matchedProduct.sellingPrice,
      simulatedHpp
    );
    const keepMarginTarget =
      matchedProduct.marginPercent > 0 && matchedProduct.marginPercent < 95
        ? matchedProduct.marginPercent
        : 35;
    const recommendedNewPrice = calculateRecommendedPrice(simulatedHpp, keepMarginTarget);

    const bepNote = simulatedBep.isProfitable
      ? `Target BEP berubah dari ${currentBep.bepUnits} unit menjadi ${simulatedBep.bepUnits} unit/bulan (${formatIDR(simulatedBep.bepRevenue)}).`
      : `Pada harga jual saat ini (${formatIDR(matchedProduct.sellingPrice)}), produk mengalami rugi kotor ${formatIDR(Math.abs(simulatedMargin.grossProfit))}/unit sehingga BEP tidak dapat tercapai tanpa penyesuaian harga.`;

    return [
      `Hasil simulasi kenaikan HPP sebesar ${formatPercent(changePct)} pada produk ${matchedProduct.name}:`,
      `1. HPP per unit naik dari ${formatIDR(matchedProduct.hppPerUnit)} menjadi ${formatIDR(simulatedHpp)}.`,
      `2. Jika harga jual tetap ${formatIDR(matchedProduct.sellingPrice)}, laba kotor menjadi ${formatIDR(simulatedMargin.grossProfit)}/unit (margin ${formatPercent(simulatedMargin.marginPercent)}, sebelumnya ${formatPercent(matchedProduct.marginPercent)}).`,
      `3. ${bepNote}`,
      `Rekomendasi aksi: untuk mempertahankan margin di kisaran ${formatPercent(keepMarginTarget)}, sesuaikan harga jual ke minimal ${formatIDR(recommendedNewPrice)} atau efisiensi komponen biaya terbesar.`,
    ].join('\n');
  }

  // 3. Product Margin / HPP / BEP analysis
  const isProductIntent =
    promptLower.includes('produk') ||
    promptLower.includes('hpp') ||
    promptLower.includes('margin') ||
    promptLower.includes('untung') ||
    promptLower.includes('bep');

  if (isProductIntent && sortedProducts.length > 0) {
    const best = sortedProducts[0];
    const lowest = sortedProducts[sortedProducts.length - 1];
    const bep = calculateBep(
      business.monthlyFixedCost,
      best.sellingPrice,
      best.hppPerUnit
    );

    const lines = [
      `Ringkasan profitabilitas produk ${business.name} (${sortedProducts.length} produk tercatat):`,
      `1. Margin tertinggi: ${best.name} dengan harga jual ${formatIDR(best.sellingPrice)}, HPP ${formatIDR(best.hppPerUnit)}, laba kotor ${formatIDR(best.grossProfitPerUnit)}/unit (${formatPercent(best.marginPercent)}).`,
    ];

    if (sortedProducts.length > 1) {
      lines.push(
        `2. Margin terendah: ${lowest.name} dengan harga jual ${formatIDR(lowest.sellingPrice)}, HPP ${formatIDR(lowest.hppPerUnit)}, laba kotor ${formatIDR(lowest.grossProfitPerUnit)}/unit (${formatPercent(lowest.marginPercent)}).`
      );
    }

    if (business.monthlyFixedCost > 0) {
      lines.push(
        bep.isProfitable
          ? `3. Estimasi BEP menggunakan ${best.name}: dibutuhkan penjualan minimal ${bep.bepUnits} unit/bulan (omzet ${formatIDR(bep.bepRevenue)}) untuk menutup biaya tetap ${formatIDR(business.monthlyFixedCost)}.`
          : `3. Peringatan BEP: harga jual ${best.name} belum melampaui HPP per unit.`
      );
    }

    return lines.join('\n');
  }

  // 4. Expense Breakdown analysis
  const isExpenseIntent =
    promptLower.includes('biaya') ||
    promptLower.includes('pengeluaran') ||
    promptLower.includes('boros') ||
    promptLower.includes('hemat');

  if (isExpenseIntent && monthSummary.expenseBreakdown.length > 0) {
    const topCategories = monthSummary.expenseBreakdown
      .slice(0, 3)
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.category}: ${formatIDR(item.totalAmount)} (${formatPercent(item.percentage)} dari total biaya, ${item.transactionCount} transaksi)`
      );

    return [
      `Rincian pengeluaran ${business.name} bulan ini mencapai total ${formatIDR(monthSummary.totalExpense)}:`,
      ...topCategories,
      `Saran pengendalian: fokuskan penghematan pada pos ${monthSummary.expenseBreakdown[0].category} agar margin bersih (${formatPercent(monthSummary.netMarginPercent)}) meningkat pada periode berikutnya.`,
    ].join('\n');
  }

  // 5. Default Financial Summary & Proactive Insight
  const insights = generateDeterministicInsights(business, monthSummary, products);
  const leadInsight = insights[0];

  if (monthSummary.transactionCount === 0) {
    return [
      `Bulan ini belum ada transaksi harian yang tercatat untuk ${business.name}, namun terdapat ${products.length} produk di Kalkulator HPP.`,
      leadInsight
        ? `Rekomendasi aktif: ${leadInsight.message}`
        : `Target omzet bulanan Anda adalah ${formatIDR(business.monthlyRevenueTarget)} dengan biaya tetap ${formatIDR(business.monthlyFixedCost)}.`,
    ].join('\n\n');
  }

  return [
    `Ringkasan keuangan ${business.name} bulan ini (${monthSummary.transactionCount} transaksi):`,
    `- Total Omzet: ${formatIDR(monthSummary.totalRevenue)}`,
    `- Total Biaya: ${formatIDR(monthSummary.totalExpense)}`,
    `- Laba Bersih: ${formatIDR(monthSummary.netProfit)} (Margin bersih ${formatPercent(monthSummary.netMarginPercent)})`,
    leadInsight ? `\nCatatan prioritas: ${leadInsight.message}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export const localRepository: AppRepository = {
  auth: {
    async register(input: RegisterInput): Promise<AuthSession> {
      const name = input.name.trim();
      const email = input.email.trim().toLowerCase();
      const password = input.password;

      if (name.length < 2) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Nama lengkap minimal 2 karakter.',
          400
        );
      }
      if (!email.includes('@') || !email.includes('.')) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Format alamat email tidak valid.',
          400
        );
      }
      if (password.length < 6) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Password minimal 6 karakter.',
          400
        );
      }

      return mutateDb((db) => {
        const duplicate = db.users.some((u) => u.email === email);
        if (duplicate) {
          throw new RepositoryError(
            'CONFLICT',
            'Email tersebut sudah terdaftar. Silakan masuk ke akun Anda.',
            409
          );
        }

        const now = new Date().toISOString();
        const userRecord: StoredUserRecord = {
          id: generateId('usr'),
          name,
          email,
          passwordDigest: hashPasswordLocal(email, password),
          createdAt: now,
          updatedAt: now,
        };

        db.users.push(userRecord);

        return {
          user: toPublicUser(userRecord),
          token: createLocalToken(userRecord.id),
        };
      });
    },

    async login(input: LoginInput): Promise<AuthSession> {
      const email = input.email.trim().toLowerCase();
      const password = input.password;

      if (!email || !password) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Email dan password wajib diisi.',
          400
        );
      }

      const db = await readDb();
      const expectedDigest = hashPasswordLocal(email, password);
      const found = db.users.find(
        (u) => u.email === email && u.passwordDigest === expectedDigest
      );

      if (!found) {
        throw new RepositoryError(
          'UNAUTHORIZED',
          'Email atau password yang Anda masukkan salah.',
          401
        );
      }

      return {
        user: toPublicUser(found),
        token: createLocalToken(found.id),
      };
    },

    async loginDemo(): Promise<AuthSession> {
      return mutateDb((db) => {
        const demoEmail = 'demo@bukuusaha.id';
        const nowIso = new Date().toISOString();

        let demoUser = db.users.find((u) => u.email === demoEmail);
        if (!demoUser) {
          demoUser = {
            id: generateId('usr'),
            name: 'Budi Santoso (Demo)',
            email: demoEmail,
            passwordDigest: hashPasswordLocal(demoEmail, 'demo123'),
            createdAt: nowIso,
            updatedAt: nowIso,
          };
          db.users.push(demoUser);
        }

        // Reset demo account data so it always starts fresh with 0 UMKM & 0 transactions like a brand-new account
        purgeUserOperationalData(db, demoUser.id);
        db.demoSeedClearedV2 = true;

        return {
          user: toPublicUser(demoUser),
          token: createLocalToken(demoUser.id),
        };
      });
    },

    async me(): Promise<User> {
      const db = await readDb();
      const record = requireAuthenticatedUser(db);
      return toPublicUser(record);
    },

    async logout(): Promise<void> {
      // Stateless token logout; local session clearing is handled by useAuthStore.clearSession()
      return Promise.resolve();
    },
  },

  businesses: {
    async list(): Promise<Business[]> {
      const db = await readDb();
      const user = requireAuthenticatedUser(db);
      return db.businesses
        .filter((b) => b.userId === user.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async getById(businessId: string): Promise<Business> {
      const db = await readDb();
      const { business } = requireOwnedBusiness(db, businessId);
      return business;
    },

    async create(input: CreateBusinessInput): Promise<Business> {
      const name = input.name.trim();
      if (name.length < 2) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Nama UMKM minimal 2 karakter.',
          400
        );
      }

      return mutateDb((db) => {
        const user = requireAuthenticatedUser(db);
        const now = new Date().toISOString();
        const created: Business = {
          id: generateId('biz'),
          userId: user.id,
          name,
          category: input.category,
          ...(input.businessStage ? { businessStage: input.businessStage } : {}),
          initialCapital: toSafeMoneyInt(input.initialCapital, 0),
          monthlyFixedCost: toSafeMoneyInt(input.monthlyFixedCost, 0),
          monthlyRevenueTarget: toSafeMoneyInt(input.monthlyRevenueTarget, 0),
          createdAt: now,
          updatedAt: now,
        };

        db.businesses.push(created);
        return created;
      });
    },

    async update(businessId: string, input: UpdateBusinessInput): Promise<Business> {
      return mutateDb((db) => {
        const { business } = requireOwnedBusiness(db, businessId);

        if (input.name !== undefined) {
          const trimmed = input.name.trim();
          if (trimmed.length < 2) {
            throw new RepositoryError(
              'VALIDATION_ERROR',
              'Nama UMKM minimal 2 karakter.',
              400
            );
          }
          business.name = trimmed;
        }

        if (input.category !== undefined) {
          business.category = input.category;
        }
        if (input.businessStage !== undefined) {
          business.businessStage = input.businessStage;
        }
        if (input.initialCapital !== undefined) {
          business.initialCapital = toSafeMoneyInt(input.initialCapital, 0);
        }
        if (input.monthlyFixedCost !== undefined) {
          business.monthlyFixedCost = toSafeMoneyInt(input.monthlyFixedCost, 0);
        }
        if (input.monthlyRevenueTarget !== undefined) {
          business.monthlyRevenueTarget = toSafeMoneyInt(input.monthlyRevenueTarget, 0);
        }

        business.updatedAt = new Date().toISOString();
        return { ...business };
      });
    },

    async remove(businessId: string): Promise<void> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);

        const removedSessionIds = new Set(
          db.chatSessions
            .filter((s) => s.businessId === businessId)
            .map((s) => s.id)
        );

        db.businesses = db.businesses.filter((b) => b.id !== businessId);
        db.products = db.products.filter((p) => p.businessId !== businessId);
        db.transactions = db.transactions.filter((t) => t.businessId !== businessId);
        db.chatSessions = db.chatSessions.filter((s) => s.businessId !== businessId);
        db.chatMessages = db.chatMessages.filter(
          (m) => !removedSessionIds.has(m.sessionId)
        );
      });
    },
  },

  products: {
    async list(businessId: string): Promise<Product[]> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      return db.products
        .filter((p) => p.businessId === businessId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async getById(businessId: string, productId: string): Promise<Product> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      const product = db.products.find(
        (p) => p.id === productId && p.businessId === businessId
      );
      if (!product) {
        throw new RepositoryError('NOT_FOUND', 'Produk tidak ditemukan.', 404);
      }
      return product;
    },

    async create(businessId: string, input: CreateProductInput): Promise<Product> {
      const name = input.name.trim();
      if (name.length === 0) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Nama produk wajib diisi.',
          400
        );
      }

      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const now = new Date().toISOString();
        const productId = generateId('prd');
        const components = buildHppComponents(productId, input.components ?? []);
        const sellingPrice = toSafeMoneyInt(input.sellingPrice, 0);
        const hppPerUnit = calculateHpp(components);
        const { grossProfit, marginPercent } = calculateProductMargin(
          sellingPrice,
          hppPerUnit
        );

        const created: Product = {
          id: productId,
          businessId,
          name,
          sku: input.sku?.trim() || null,
          sellingPrice,
          hppPerUnit,
          grossProfitPerUnit: grossProfit,
          marginPercent,
          components,
          createdAt: now,
          updatedAt: now,
        };

        db.products.push(created);
        return created;
      });
    },

    async update(
      businessId: string,
      productId: string,
      input: UpdateProductInput
    ): Promise<Product> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const product = db.products.find(
          (p) => p.id === productId && p.businessId === businessId
        );
        if (!product) {
          throw new RepositoryError('NOT_FOUND', 'Produk tidak ditemukan.', 404);
        }

        if (input.name !== undefined) {
          const trimmed = input.name.trim();
          if (trimmed.length === 0) {
            throw new RepositoryError(
              'VALIDATION_ERROR',
              'Nama produk tidak boleh kosong.',
              400
            );
          }
          product.name = trimmed;
        }

        if (input.sku !== undefined) {
          product.sku = input.sku?.trim() || null;
        }
        if (input.sellingPrice !== undefined) {
          product.sellingPrice = toSafeMoneyInt(input.sellingPrice, 0);
        }
        if (input.components !== undefined) {
          product.components = buildHppComponents(product.id, input.components);
        }

        product.hppPerUnit = calculateHpp(product.components);
        const { grossProfit, marginPercent } = calculateProductMargin(
          product.sellingPrice,
          product.hppPerUnit
        );
        product.grossProfitPerUnit = grossProfit;
        product.marginPercent = marginPercent;
        product.updatedAt = new Date().toISOString();

        return { ...product, components: [...product.components] };
      });
    },

    async remove(businessId: string, productId: string): Promise<void> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const initialLen = db.products.length;
        db.products = db.products.filter(
          (p) => !(p.id === productId && p.businessId === businessId)
        );
        if (db.products.length === initialLen) {
          throw new RepositoryError('NOT_FOUND', 'Produk tidak ditemukan.', 404);
        }
      });
    },
  },

  transactions: {
    async list(
      businessId: string,
      filter?: TransactionFilter
    ): Promise<PaginatedResult<Transaction>> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);

      const typeFilter = filter?.type;
      const categoryFilter = filter?.category?.trim().toLowerCase();
      const searchFilter = filter?.search?.trim().toLowerCase();
      const startMs = filter?.startDate
        ? new Date(filter.startDate).getTime()
        : null;
      const endMs = filter?.endDate ? new Date(filter.endDate).getTime() : null;

      const matched = db.transactions
        .filter((tx) => {
          if (tx.businessId !== businessId) return false;
          if (typeFilter && tx.type !== typeFilter) return false;
          if (categoryFilter && tx.category.toLowerCase() !== categoryFilter) {
            return false;
          }
          if (searchFilter) {
            const haystack = `${tx.note} ${tx.category}`.toLowerCase();
            if (!haystack.includes(searchFilter)) return false;
          }
          if (startMs !== null && !Number.isNaN(startMs)) {
            const txMs = new Date(tx.transactionDate).getTime();
            if (txMs < startMs) return false;
          }
          if (endMs !== null && !Number.isNaN(endMs)) {
            const txMs = new Date(tx.transactionDate).getTime();
            if (txMs > endMs) return false;
          }
          return true;
        })
        .sort((a, b) => {
          const dateDiff = b.transactionDate.localeCompare(a.transactionDate);
          return dateDiff !== 0 ? dateDiff : b.createdAt.localeCompare(a.createdAt);
        });

      const page = Math.max(1, Math.trunc(filter?.page ?? 1));
      const limit = Math.max(1, Math.min(200, Math.trunc(filter?.limit ?? 25)));
      const offset = (page - 1) * limit;
      const items = matched.slice(offset, offset + limit);

      return {
        items,
        total: matched.length,
        page,
        limit,
        hasMore: offset + items.length < matched.length,
      };
    },

    async getById(businessId: string, transactionId: string): Promise<Transaction> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      const tx = db.transactions.find(
        (t) => t.id === transactionId && t.businessId === businessId
      );
      if (!tx) {
        throw new RepositoryError('NOT_FOUND', 'Transaksi tidak ditemukan.', 404);
      }
      return tx;
    },

    async create(
      businessId: string,
      input: CreateTransactionInput
    ): Promise<Transaction> {
      const amount = toSafeMoneyInt(input.amount, 0);
      if (amount <= 0) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Nominal transaksi harus lebih dari Rp 0.',
          400
        );
      }
      const category = input.category.trim();
      if (category.length === 0) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Kategori transaksi wajib dipilih.',
          400
        );
      }

      const parsedDate = new Date(input.transactionDate);
      if (Number.isNaN(parsedDate.getTime())) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Tanggal transaksi tidak valid.',
          400
        );
      }

      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const now = new Date().toISOString();
        const created: Transaction = {
          id: generateId('tx'),
          businessId,
          type: input.type,
          category,
          amount,
          note: input.note?.trim() ?? '',
          transactionDate: parsedDate.toISOString(),
          createdAt: now,
          updatedAt: now,
        };

        db.transactions.push(created);
        return created;
      });
    },

    async update(
      businessId: string,
      transactionId: string,
      input: UpdateTransactionInput
    ): Promise<Transaction> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const tx = db.transactions.find(
          (t) => t.id === transactionId && t.businessId === businessId
        );
        if (!tx) {
          throw new RepositoryError('NOT_FOUND', 'Transaksi tidak ditemukan.', 404);
        }

        if (input.type !== undefined) {
          tx.type = input.type;
        }
        if (input.category !== undefined) {
          const trimmed = input.category.trim();
          if (trimmed.length === 0) {
            throw new RepositoryError(
              'VALIDATION_ERROR',
              'Kategori transaksi tidak boleh kosong.',
              400
            );
          }
          tx.category = trimmed;
        }
        if (input.amount !== undefined) {
          const safeAmount = toSafeMoneyInt(input.amount, 0);
          if (safeAmount <= 0) {
            throw new RepositoryError(
              'VALIDATION_ERROR',
              'Nominal transaksi harus lebih dari Rp 0.',
              400
            );
          }
          tx.amount = safeAmount;
        }
        if (input.note !== undefined) {
          tx.note = input.note.trim();
        }
        if (input.transactionDate !== undefined) {
          const parsedDate = new Date(input.transactionDate);
          if (Number.isNaN(parsedDate.getTime())) {
            throw new RepositoryError(
              'VALIDATION_ERROR',
              'Tanggal transaksi tidak valid.',
              400
            );
          }
          tx.transactionDate = parsedDate.toISOString();
        }

        tx.updatedAt = new Date().toISOString();
        return { ...tx };
      });
    },

    async remove(businessId: string, transactionId: string): Promise<void> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const initialLen = db.transactions.length;
        db.transactions = db.transactions.filter(
          (t) => !(t.id === transactionId && t.businessId === businessId)
        );
        if (db.transactions.length === initialLen) {
          throw new RepositoryError('NOT_FOUND', 'Transaksi tidak ditemukan.', 404);
        }
      });
    },
  },

  analytics: {
    async getSummary(
      businessId: string,
      period: AnalyticsPeriod,
      referenceDate?: Date
    ): Promise<FinancialSummary> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      const businessTransactions = db.transactions.filter(
        (t) => t.businessId === businessId
      );
      return calculateFinancialSummary(businessTransactions, period, referenceDate);
    },

    async getInsights(
      businessId: string,
      period: AnalyticsPeriod,
      referenceDate?: Date
    ): Promise<ProactiveInsight[]> {
      const db = await readDb();
      const { business } = requireOwnedBusiness(db, businessId);
      const businessTransactions = db.transactions.filter(
        (t) => t.businessId === businessId
      );
      const businessProducts = db.products.filter(
        (p) => p.businessId === businessId
      );
      const summary = calculateFinancialSummary(
        businessTransactions,
        period,
        referenceDate
      );
      return generateDeterministicInsights(business, summary, businessProducts);
    },

    async simulateBep(
      businessId: string,
      input: BepSimulationInput
    ): Promise<BepSimulationResult> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      return calculateBep(
        input.monthlyFixedCost,
        input.sellingPrice,
        input.hppPerUnit
      );
    },
  },

  chatbot: {
    async listSessions(businessId: string): Promise<ChatSession[]> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      return db.chatSessions
        .filter((s) => s.businessId === businessId)
        .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
    },

    async createSession(businessId: string, title?: string): Promise<ChatSession> {
      return mutateDb((db) => {
        const { business } = requireOwnedBusiness(db, businessId);
        const now = new Date().toISOString();
        const session: ChatSession = {
          id: generateId('chat'),
          businessId,
          title: title?.trim() || `Konsultasi ${business.name}`,
          summary: null,
          lastMessageAt: now,
          createdAt: now,
          updatedAt: now,
        };
        db.chatSessions.push(session);
        return session;
      });
    },

    async removeSession(businessId: string, sessionId: string): Promise<void> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const session = db.chatSessions.find(
          (s) => s.id === sessionId && s.businessId === businessId
        );
        if (!session) {
          throw new RepositoryError('NOT_FOUND', 'Sesi konsultasi tidak ditemukan.', 404);
        }
        db.chatSessions = db.chatSessions.filter((s) => s.id !== sessionId);
        db.chatMessages = db.chatMessages.filter((m) => m.sessionId !== sessionId);
      });
    },

    async listMessages(
      businessId: string,
      sessionId: string
    ): Promise<ChatMessage[]> {
      const db = await readDb();
      requireOwnedBusiness(db, businessId);
      const session = db.chatSessions.find(
        (s) => s.id === sessionId && s.businessId === businessId
      );
      if (!session) {
        throw new RepositoryError('NOT_FOUND', 'Sesi konsultasi tidak ditemukan.', 404);
      }

      return db.chatMessages
        .filter((m) => m.sessionId === sessionId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async sendMessage(
      businessId: string,
      input: SendChatMessageInput
    ): Promise<SendChatMessageResponse> {
      const content = input.content.trim();
      if (content.length === 0) {
        throw new RepositoryError(
          'VALIDATION_ERROR',
          'Pesan konsultasi tidak boleh kosong.',
          400
        );
      }

      return mutateDb((db) => {
        const { business } = requireOwnedBusiness(db, businessId);
        const session = db.chatSessions.find(
          (s) => s.id === input.sessionId && s.businessId === businessId
        );
        if (!session) {
          throw new RepositoryError('NOT_FOUND', 'Sesi konsultasi tidak ditemukan.', 404);
        }

        const existingSessionMessages = db.chatMessages.filter(
          (m) => m.sessionId === session.id
        );

        const userTimestamp = new Date().toISOString();
        const userMessage: ChatMessage = {
          id: generateId('msg'),
          sessionId: session.id,
          role: 'user',
          content,
          feedback: null,
          createdAt: userTimestamp,
        };

        const businessProducts = db.products.filter(
          (p) => p.businessId === businessId
        );
        const businessTransactions = db.transactions.filter(
          (t) => t.businessId === businessId
        );

        const replyContent = buildDeterministicAssistantReply(
          business,
          businessProducts,
          businessTransactions,
          content
        );

        const assistantTimestamp = new Date(Date.now() + 1).toISOString();
        const assistantMessage: ChatMessage = {
          id: generateId('msg'),
          sessionId: session.id,
          role: 'assistant',
          content: replyContent,
          feedback: null,
          createdAt: assistantTimestamp,
        };

        db.chatMessages.push(userMessage, assistantMessage);

        if (existingSessionMessages.length === 0) {
          session.title =
            content.length > 48 ? `${content.slice(0, 45).trim()}...` : content;
        }
        session.lastMessageAt = assistantTimestamp;
        session.updatedAt = assistantTimestamp;

        return {
          session: { ...session },
          userMessage,
          assistantMessage,
        };
      });
    },

    async submitFeedback(
      businessId: string,
      messageId: string,
      input: SubmitAiFeedbackInput
    ): Promise<AiFeedback> {
      return mutateDb((db) => {
        requireOwnedBusiness(db, businessId);
        const message = db.chatMessages.find((m) => m.id === messageId);
        if (!message) {
          throw new RepositoryError('NOT_FOUND', 'Pesan AI tidak ditemukan.', 404);
        }

        const parentSession = db.chatSessions.find(
          (s) => s.id === message.sessionId && s.businessId === businessId
        );
        if (!parentSession) {
          throw new RepositoryError(
            'FORBIDDEN',
            'Pesan tersebut tidak termasuk dalam UMKM aktif ini.',
            403
          );
        }

        const feedback: AiFeedback = {
          id: message.feedback?.id ?? generateId('fb'),
          messageId: message.id,
          rating: input.rating,
          comment: input.comment?.trim() || null,
          createdAt: new Date().toISOString(),
        };

        message.feedback = feedback;
        return feedback;
      });
    },
  },
};
