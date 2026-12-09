import type {
  AnalyticsPeriod,
  BepSimulationResult,
  Business,
  BusinessCategory,
  ExpenseCategoryBreakdown,
  FinancialSummary,
  ProactiveInsight,
  Product,
  Transaction,
} from '../types/domain';
import { formatIDR, formatPercent } from './format';

interface CategoryBenchmark {
  label: string;
  minGrossMargin: number;
  minNetMargin: number;
}

const CATEGORY_BENCHMARKS: Record<BusinessCategory, CategoryBenchmark> = {
  FNB: { label: 'Kuliner (F&B)', minGrossMargin: 40, minNetMargin: 15 },
  RETAIL: { label: 'Retail & Dagang', minGrossMargin: 20, minNetMargin: 10 },
  SERVICE: { label: 'Jasa & Layanan', minGrossMargin: 50, minNetMargin: 25 },
  OTHER: { label: 'Usaha Umum', minGrossMargin: 25, minNetMargin: 12 },
};

function toSafeInt(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const rounded = Math.round(value);
  return Object.is(rounded, -0) ? 0 : rounded;
}

function toSafeNonNegativeInt(value: number): number {
  return Math.max(0, toSafeInt(value));
}

function toSafePercent(value: number, decimals: number = 2): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function computeChangePercent(current: number, previous: number): number {
  if (previous === 0) {
    if (current === 0) return 0;
    return current > 0 ? 100 : -100;
  }
  return toSafePercent(((current - previous) / Math.abs(previous)) * 100, 2);
}

interface PeriodWindow {
  currentStart: Date;
  currentEnd: Date;
  previousStart: Date;
  previousEnd: Date;
}

function resolvePeriodWindow(period: AnalyticsPeriod, referenceDate?: Date): PeriodWindow {
  const base =
    referenceDate && !Number.isNaN(referenceDate.getTime())
      ? new Date(referenceDate.getTime())
      : new Date();

  if (period === 'day') {
    const currentStart = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      0,
      0,
      0,
      0
    );
    const currentEnd = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      23,
      59,
      59,
      999
    );
    const previousStart = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() - 1,
      0,
      0,
      0,
      0
    );
    const previousEnd = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() - 1,
      23,
      59,
      59,
      999
    );
    return { currentStart, currentEnd, previousStart, previousEnd };
  }

  if (period === 'week') {
    // ISO Monday-Sunday week in local timezone
    const dayOfWeek = base.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const currentStart = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate() + diffToMonday,
      0,
      0,
      0,
      0
    );
    const currentEnd = new Date(
      currentStart.getFullYear(),
      currentStart.getMonth(),
      currentStart.getDate() + 6,
      23,
      59,
      59,
      999
    );
    const previousStart = new Date(
      currentStart.getFullYear(),
      currentStart.getMonth(),
      currentStart.getDate() - 7,
      0,
      0,
      0,
      0
    );
    const previousEnd = new Date(
      currentStart.getFullYear(),
      currentStart.getMonth(),
      currentStart.getDate() - 1,
      23,
      59,
      59,
      999
    );
    return { currentStart, currentEnd, previousStart, previousEnd };
  }

  // Default: 'month'
  const currentStart = new Date(base.getFullYear(), base.getMonth(), 1, 0, 0, 0, 0);
  const currentEnd = new Date(
    base.getFullYear(),
    base.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
  const previousStart = new Date(
    base.getFullYear(),
    base.getMonth() - 1,
    1,
    0,
    0,
    0,
    0
  );
  const previousEnd = new Date(
    base.getFullYear(),
    base.getMonth(),
    0,
    23,
    59,
    59,
    999
  );

  return { currentStart, currentEnd, previousStart, previousEnd };
}

/**
 * Calculates deterministic HPP per unit by summing all non-negative integer component costs.
 */
export function calculateHpp(components: { costAmount: number }[]): number {
  if (!Array.isArray(components) || components.length === 0) {
    return 0;
  }

  let total = 0;
  for (let i = 0; i < components.length; i += 1) {
    total += toSafeNonNegativeInt(components[i].costAmount);
  }
  return total;
}

/**
 * Calculates gross profit per unit (integer IDR) and gross margin percentage.
 */
export function calculateProductMargin(
  sellingPrice: number,
  hppPerUnit: number
): { grossProfit: number; marginPercent: number } {
  const safePrice = toSafeNonNegativeInt(sellingPrice);
  const safeHpp = toSafeNonNegativeInt(hppPerUnit);
  const grossProfit = safePrice - safeHpp;
  const marginPercent =
    safePrice > 0 ? toSafePercent((grossProfit / safePrice) * 100, 2) : 0;

  return {
    grossProfit,
    marginPercent,
  };
}

/**
 * Calculates minimum integer selling price to reach target gross margin percentage.
 * Safely handles invalid inputs and targetMarginPercent >= 100 without returning NaN or Infinity.
 */
export function calculateRecommendedPrice(
  hppPerUnit: number,
  targetMarginPercent: number
): number {
  const safeHpp = toSafeNonNegativeInt(hppPerUnit);
  if (safeHpp === 0) {
    return 0;
  }

  if (Number.isNaN(targetMarginPercent) || targetMarginPercent >= 100) {
    return 0;
  }

  if (targetMarginPercent <= 0) {
    return safeHpp;
  }

  const divisor = 1 - targetMarginPercent / 100;
  if (divisor <= 0) {
    return 0;
  }

  const rawPrice = safeHpp / divisor;
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
    return 0;
  }

  return Math.ceil(rawPrice);
}

/**
 * Calculates monthly Break Even Point (units and Rupiah revenue).
 * Safely handles sellingPrice <= hppPerUnit with isProfitable: false and 0 values (no Infinity).
 */
export function calculateBep(
  monthlyFixedCost: number,
  sellingPrice: number,
  hppPerUnit: number
): BepSimulationResult {
  const safeFixedCost = toSafeNonNegativeInt(monthlyFixedCost);
  const safeSellingPrice = toSafeNonNegativeInt(sellingPrice);
  const safeHpp = toSafeNonNegativeInt(hppPerUnit);
  const contributionMarginPerUnit = safeSellingPrice - safeHpp;

  if (safeSellingPrice <= safeHpp || contributionMarginPerUnit <= 0) {
    return {
      monthlyFixedCost: safeFixedCost,
      sellingPrice: safeSellingPrice,
      hppPerUnit: safeHpp,
      contributionMarginPerUnit,
      contributionMarginRatio: 0,
      bepUnits: 0,
      bepRevenue: 0,
      isProfitable: false,
    };
  }

  const contributionMarginRatio = toSafePercent(
    (contributionMarginPerUnit / safeSellingPrice) * 100,
    2
  );

  const bepUnits =
    safeFixedCost === 0 ? 0 : Math.ceil(safeFixedCost / contributionMarginPerUnit);
  const bepRevenue = bepUnits * safeSellingPrice;

  return {
    monthlyFixedCost: safeFixedCost,
    sellingPrice: safeSellingPrice,
    hppPerUnit: safeHpp,
    contributionMarginPerUnit,
    contributionMarginRatio,
    bepUnits,
    bepRevenue,
    isProfitable: true,
  };
}

/**
 * Aggregates revenue, expense, net profit, margin, cashflow, period-over-period comparison,
 * and sorted expense breakdown in a single deterministic pass.
 */
export function calculateFinancialSummary(
  transactions: Transaction[],
  period: AnalyticsPeriod,
  referenceDate?: Date
): FinancialSummary {
  const window = resolvePeriodWindow(period, referenceDate);
  const curStartMs = window.currentStart.getTime();
  const curEndMs = window.currentEnd.getTime();
  const prevStartMs = window.previousStart.getTime();
  const prevEndMs = window.previousEnd.getTime();

  let totalRevenue = 0;
  let totalExpense = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  let previousRevenue = 0;
  let previousExpense = 0;
  let previousTxCount = 0;

  const expenseCategories = new Map<string, { totalAmount: number; count: number }>();

  const list = Array.isArray(transactions) ? transactions : [];
  for (let i = 0; i < list.length; i += 1) {
    const tx = list[i];
    const txMs = new Date(tx.transactionDate).getTime();
    if (Number.isNaN(txMs)) {
      continue;
    }

    const amount = toSafeNonNegativeInt(tx.amount);

    if (txMs >= curStartMs && txMs <= curEndMs) {
      if (tx.type === 'INCOME') {
        totalRevenue += amount;
        incomeCount += 1;
      } else {
        totalExpense += amount;
        expenseCount += 1;
        const categoryName = tx.category.trim() || 'Lainnya';
        const existing = expenseCategories.get(categoryName);
        if (existing) {
          existing.totalAmount += amount;
          existing.count += 1;
        } else {
          expenseCategories.set(categoryName, { totalAmount: amount, count: 1 });
        }
      }
    } else if (txMs >= prevStartMs && txMs <= prevEndMs) {
      if (tx.type === 'INCOME') {
        previousRevenue += amount;
      } else {
        previousExpense += amount;
      }
      previousTxCount += 1;
    }
  }

  const netProfit = totalRevenue - totalExpense;
  const cashflow = netProfit;
  const netMarginPercent =
    totalRevenue > 0 ? toSafePercent((netProfit / totalRevenue) * 100, 2) : 0;

  const previousNetProfit = previousRevenue - previousExpense;

  const expenseBreakdown: ExpenseCategoryBreakdown[] = [];
  expenseCategories.forEach((entry, category) => {
    expenseBreakdown.push({
      category,
      totalAmount: entry.totalAmount,
      percentage:
        totalExpense > 0
          ? toSafePercent((entry.totalAmount / totalExpense) * 100, 2)
          : 0,
      transactionCount: entry.count,
    });
  });

  expenseBreakdown.sort((a, b) => {
    if (b.totalAmount !== a.totalAmount) {
      return b.totalAmount - a.totalAmount;
    }
    return a.category.localeCompare(b.category);
  });

  return {
    period,
    periodStart: window.currentStart.toISOString(),
    periodEnd: window.currentEnd.toISOString(),
    totalRevenue,
    totalExpense,
    netProfit,
    netMarginPercent,
    cashflow,
    incomeCount,
    expenseCount,
    transactionCount: incomeCount + expenseCount,
    comparison: {
      previousPeriodStart: window.previousStart.toISOString(),
      previousPeriodEnd: window.previousEnd.toISOString(),
      previousRevenue,
      previousExpense,
      previousNetProfit,
      revenueChangePercent: computeChangePercent(totalRevenue, previousRevenue),
      expenseChangePercent: computeChangePercent(totalExpense, previousExpense),
      netProfitChangePercent: computeChangePercent(netProfit, previousNetProfit),
      hasPreviousData: previousTxCount > 0,
    },
    expenseBreakdown,
  };
}

/**
 * Generates 1 to 2 concrete, number-backed proactive insights for the active business,
 * including full Cold-Start guidance when transaction count is 0.
 */
export function generateDeterministicInsights(
  business: Business,
  summary: FinancialSummary,
  products: Product[]
): ProactiveInsight[] {
  const benchmark = CATEGORY_BENCHMARKS[business.category];
  const nowIso = new Date().toISOString();
  const insights: ProactiveInsight[] = [];
  const fixedCost = toSafeNonNegativeInt(business.monthlyFixedCost);
  const revenueTarget = toSafeNonNegativeInt(business.monthlyRevenueTarget);

  const periodLabel =
    summary.period === 'day'
      ? 'hari ini'
      : summary.period === 'week'
        ? 'minggu ini'
        : 'bulan ini';

  // Cold-start mode: 0 operational transactions in the selected period
  if (summary.transactionCount === 0) {
    if (products.length === 0) {
      const dailyTarget = revenueTarget > 0 ? Math.ceil(revenueTarget / 30) : 0;

      if (business.businessStage === 'GROWING_MESSY') {
        insights.push({
          id: `insight-cold-setup-${business.id}-${summary.period}`,
          businessId: business.id,
          period: summary.period,
          title: 'Mulai Catat Kas Usaha Hari Ini',
          message: `Belum ada transaksi ${periodLabel} untuk ${business.name}. Catat pemasukan dan pengeluaran hari ini di menu Transaksi agar kas usaha terpisah dari uang pribadi dan untung bersih langsung terlihat.`,
          severity: 'info',
          suggestedPrompt: `Bagaimana cara praktis memisahkan pencatatan kas harian untuk ${business.name}?`,
          metricLabel: 'Target Margin Bersih',
          metricValue: formatPercent(benchmark.minNetMargin),
          generatedAt: nowIso,
        });
      } else if (business.businessStage === 'SCALING_PROFIT') {
        insights.push({
          id: `insight-cold-setup-${business.id}-${summary.period}`,
          businessId: business.id,
          period: summary.period,
          title: 'Audit Margin Produk Tertinggi & Terendah',
          message: `Masukkan daftar produk ${business.name} di menu Kalkulator HPP untuk mengaudit urutan margin tertinggi hingga terendah dibanding standar ${benchmark.label} (${formatPercent(benchmark.minGrossMargin)}).`,
          severity: 'info',
          suggestedPrompt: `Bantu saya mengaudit margin produk tertinggi dan terendah untuk ${business.name}`,
          metricLabel: 'Standar Margin Kotor',
          metricValue: formatPercent(benchmark.minGrossMargin),
          generatedAt: nowIso,
        });
      } else {
        insights.push({
          id: `insight-cold-setup-${business.id}-${summary.period}`,
          businessId: business.id,
          period: summary.period,
          title: 'Hitung HPP & Simulasi Harga Jual Pertama',
          message:
            fixedCost > 0
              ? `${business.name} memiliki biaya tetap ${formatIDR(fixedCost)}/bulan. Hitung HPP dan simulasi harga jual produk pertama di menu Kalkulator agar target BEP unit terhitung akurat.`
              : `Langkah awal untuk ${business.name}: buka menu Kalkulator untuk menghitung HPP produk pertama dan simulasi harga jual aman dengan margin minimal ${formatPercent(benchmark.minGrossMargin)}.`,
          severity: 'info',
          suggestedPrompt: `Bantu saya menghitung HPP dan simulasi harga jual produk pertama untuk ${business.name}`,
          metricLabel: 'Target Margin Kotor',
          metricValue: formatPercent(benchmark.minGrossMargin),
          generatedAt: nowIso,
        });
      }

      if (revenueTarget > 0) {
        const fixedRatio = toSafePercent((fixedCost / revenueTarget) * 100, 1);
        const ratioNote =
          fixedCost > 0 ? ` (rasio biaya tetap ${formatPercent(fixedRatio)})` : '';
        insights.push({
          id: `insight-cold-target-${business.id}-${summary.period}`,
          businessId: business.id,
          period: summary.period,
          title: 'Estimasi Target Omzet Harian',
          message: `Untuk mencapai target omzet ${formatIDR(revenueTarget)}/bulan, Anda membutuhkan rata-rata penjualan ${formatIDR(dailyTarget)}/hari${ratioNote}.`,
          severity: fixedCost > 0 && fixedRatio > 40 ? 'warning' : 'info',
          suggestedPrompt: `Bagaimana strategi mencapai target omzet ${formatIDR(revenueTarget)} per bulan?`,
          metricLabel: 'Target Harian',
          metricValue: formatIDR(dailyTarget),
          generatedAt: nowIso,
        });
      }

      return insights.slice(0, 2);
    }

    // Cold-start with existing HPP products
    const sortedByMargin = [...products].sort((a, b) => b.marginPercent - a.marginPercent);
    const bestProduct = sortedByMargin[0];
    const lowestProduct = sortedByMargin[sortedByMargin.length - 1];
    const bep = calculateBep(fixedCost, bestProduct.sellingPrice, bestProduct.hppPerUnit);

    if (bep.isProfitable && fixedCost > 0) {
      const dailyUnits = Math.max(1, Math.ceil(bep.bepUnits / 30));
      insights.push({
        id: `insight-cold-bep-${business.id}-${summary.period}`,
        businessId: business.id,
        period: summary.period,
        title: `Simulasi BEP: ${bestProduct.name}`,
        message: `Dengan biaya tetap ${formatIDR(fixedCost)}/bulan, Anda perlu menjual ${bep.bepUnits} unit ${bestProduct.name} (${dailyUnits} unit/hari, setara ${formatIDR(bep.bepRevenue)}) untuk balik modal.`,
        severity: 'info',
        suggestedPrompt: `Analisis simulasi BEP produk ${bestProduct.name}`,
        metricLabel: 'Target BEP',
        metricValue: `${bep.bepUnits} unit`,
        generatedAt: nowIso,
      });
    }

    if (lowestProduct.marginPercent < benchmark.minGrossMargin) {
      const recPrice = calculateRecommendedPrice(
        lowestProduct.hppPerUnit,
        benchmark.minGrossMargin
      );
      insights.push({
        id: `insight-cold-margin-${business.id}-${lowestProduct.id}`,
        businessId: business.id,
        period: summary.period,
        title: `Margin ${lowestProduct.name} di Bawah Standar`,
        message: `Margin kotor ${lowestProduct.name} saat ini ${formatPercent(lowestProduct.marginPercent)} (standar ${benchmark.label}: ${formatPercent(benchmark.minGrossMargin)}). Pertimbangkan harga jual minimal ${formatIDR(recPrice)}.`,
        severity: lowestProduct.grossProfitPerUnit <= 0 ? 'danger' : 'warning',
        suggestedPrompt: `Simulasikan kenaikan harga jual untuk produk ${lowestProduct.name}`,
        metricLabel: 'Rekomendasi Harga',
        metricValue: formatIDR(recPrice),
        generatedAt: nowIso,
      });
    } else if (insights.length === 0) {
      insights.push({
        id: `insight-cold-ready-${business.id}-${summary.period}`,
        businessId: business.id,
        period: summary.period,
        title: 'Struktur Harga Produk Siap Beroperasi',
        message: `Margin produk tertinggi (${bestProduct.name}: ${formatPercent(bestProduct.marginPercent)}) sudah memenuhi standar ${benchmark.label}. Mulai catat transaksi harian untuk memantau arus kas nyata.`,
        severity: 'positive',
        suggestedPrompt: 'Apa langkah promosi awal yang efektif sebelum transaksi berjalan?',
        metricLabel: 'Margin Tertinggi',
        metricValue: formatPercent(bestProduct.marginPercent),
        generatedAt: nowIso,
      });
    }

    return insights.slice(0, 2);
  }

  // Active mode: real transactions exist in this period
  const topExpense = summary.expenseBreakdown[0];

  if (summary.netProfit < 0) {
    const topExpenseNote = topExpense
      ? ` Pos pengeluaran terbesar adalah ${topExpense.category} (${formatIDR(topExpense.totalAmount)}, ${formatPercent(topExpense.percentage)} dari total biaya).`
      : '';
    insights.push({
      id: `insight-deficit-${business.id}-${summary.period}`,
      businessId: business.id,
      period: summary.period,
      title: `Arus Kas Defisit ${formatIDR(Math.abs(summary.netProfit))}`,
      message: `Total pengeluaran ${periodLabel} (${formatIDR(summary.totalExpense)}) melampaui omzet (${formatIDR(summary.totalRevenue)}).${topExpenseNote}`,
      severity: 'danger',
      suggestedPrompt: `Analisis penyebab defisit ${periodLabel} dan pos biaya yang harus ditekan`,
      metricLabel: 'Defisit Bersih',
      metricValue: formatIDR(summary.netProfit),
      generatedAt: nowIso,
    });
  } else if (
    summary.totalRevenue > 0 &&
    summary.netMarginPercent < benchmark.minNetMargin
  ) {
    const topExpenseNote = topExpense
      ? ` Cek efisiensi pos ${topExpense.category} yang menyerap ${formatIDR(topExpense.totalAmount)} (${formatPercent(topExpense.percentage)} biaya).`
      : '';
    insights.push({
      id: `insight-thin-net-${business.id}-${summary.period}`,
      businessId: business.id,
      period: summary.period,
      title: `Margin Bersih Tipis (${formatPercent(summary.netMarginPercent)})`,
      message: `Laba bersih ${periodLabel} tercatat ${formatIDR(summary.netProfit)}, masih di bawah batas sehat ${benchmark.label} (${formatPercent(benchmark.minNetMargin)}).${topExpenseNote}`,
      severity: 'warning',
      suggestedPrompt: `Bagaimana cara menaikkan margin bersih ${periodLabel} ke atas ${formatPercent(benchmark.minNetMargin)}?`,
      metricLabel: 'Margin Bersih',
      metricValue: formatPercent(summary.netMarginPercent),
      generatedAt: nowIso,
    });
  } else {
    const targetProgress =
      summary.period === 'month' && revenueTarget > 0
        ? ` (${formatPercent(toSafePercent((summary.totalRevenue / revenueTarget) * 100, 1))} dari target bulanan ${formatIDR(revenueTarget)})`
        : '';
    insights.push({
      id: `insight-healthy-profit-${business.id}-${summary.period}`,
      businessId: business.id,
      period: summary.period,
      title: `Margin Bersih Sehat (${formatPercent(summary.netMarginPercent)})`,
      message: `Omzet ${periodLabel} mencapai ${formatIDR(summary.totalRevenue)}${targetProgress} dengan laba bersih ${formatIDR(summary.netProfit)}.`,
      severity: 'positive',
      suggestedPrompt: `Evaluasi performa laba ${periodLabel} dan peluang ekspansi`,
      metricLabel: 'Laba Bersih',
      metricValue: formatIDR(summary.netProfit),
      generatedAt: nowIso,
    });
  }

  // Second insight: product margin anomaly or period-over-period expense surge
  if (products.length > 0) {
    const lowestProduct = [...products].sort(
      (a, b) => a.marginPercent - b.marginPercent
    )[0];

    if (lowestProduct.marginPercent < benchmark.minGrossMargin) {
      const recPrice = calculateRecommendedPrice(
        lowestProduct.hppPerUnit,
        benchmark.minGrossMargin
      );
      insights.push({
        id: `insight-prod-margin-${business.id}-${lowestProduct.id}`,
        businessId: business.id,
        period: summary.period,
        title: `Evaluasi Harga Jual ${lowestProduct.name}`,
        message: `Produk ${lowestProduct.name} memiliki HPP ${formatIDR(lowestProduct.hppPerUnit)} dan margin ${formatPercent(lowestProduct.marginPercent)}. Harga jual disarankan minimal ${formatIDR(recPrice)} agar mencapai margin ${formatPercent(benchmark.minGrossMargin)}.`,
        severity: lowestProduct.grossProfitPerUnit <= 0 ? 'danger' : 'warning',
        suggestedPrompt: `Simulasikan penyesuaian harga atau HPP untuk ${lowestProduct.name}`,
        metricLabel: 'Margin Produk',
        metricValue: formatPercent(lowestProduct.marginPercent),
        generatedAt: nowIso,
      });
    }
  }

  if (
    insights.length < 2 &&
    summary.comparison.hasPreviousData &&
    summary.comparison.expenseChangePercent > 15
  ) {
    insights.push({
      id: `insight-expense-spike-${business.id}-${summary.period}`,
      businessId: business.id,
      period: summary.period,
      title: `Biaya Naik ${formatPercent(summary.comparison.expenseChangePercent)}`,
      message: `Pengeluaran ${periodLabel} (${formatIDR(summary.totalExpense)}) meningkat dibanding periode sebelumnya (${formatIDR(summary.comparison.previousExpense)}). Pastikan kenaikan biaya sejalan dengan volume penjualan.`,
      severity: 'warning',
      suggestedPrompt: `Bandingkan rincian pengeluaran ${periodLabel} dengan periode lalu`,
      metricLabel: 'Kenaikan Biaya',
      metricValue: `+${formatPercent(summary.comparison.expenseChangePercent)}`,
      generatedAt: nowIso,
    });
  }

  return insights.slice(0, 2);
}
