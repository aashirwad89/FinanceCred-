import {
  BudgetCategory,
  CredScoreBreakdown,
  EntrepreneurProfile,
  InvestorProfile,
  LearningModule,
  ReadinessStatus,
  ReadinessTask,
  StartupProject,
  Transaction,
} from '../types';

export function formatCurrency(amount: number, compact = false): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (compact) {
    if (abs >= 1_000_000) {
      return `${sign}$${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2).replace(/\.00$/, '')}M`;
    }
    if (abs >= 1_000) {
      return `${sign}$${(abs / 1_000).toFixed(abs >= 100_000 ? 0 : 1).replace(/\.0$/, '')}K`;
    }
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTicketRange(min: number, max: number): string {
  return `${formatCurrency(min, true)} – ${formatCurrency(max, true)}`;
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function getCredTier(score: number): ReadinessStatus {
  if (score >= 780) return 'Institutional Ready';
  if (score >= 690) return 'Investor Ready';
  if (score >= 580) return 'Growth Building';
  return 'Foundation Stage';
}

export function getCredTierStyles(tier: ReadinessStatus): {
  bg: string;
  text: string;
  border: string;
  dot: string;
} {
  switch (tier) {
    case 'Institutional Ready':
      return {
        bg: 'bg-[#ECF9F6]',
        text: 'text-[#117864]',
        border: 'border-[#BCEBE0]',
        dot: 'bg-[#20B99A]',
      };
    case 'Investor Ready':
      return {
        bg: 'bg-[#FBF7EE]',
        text: 'text-[#8C6D32]',
        border: 'border-[#EAE0C8]',
        dot: 'bg-[#C4A362]',
      };
    case 'Growth Building':
      return {
        bg: 'bg-[#F1F5F9]',
        text: 'text-[#334155]',
        border: 'border-[#CBD5E1]',
        dot: 'bg-[#475569]',
      };
    default:
      return {
        bg: 'bg-[#FEF2F2]',
        text: 'text-[#991B1B]',
        border: 'border-[#FECACA]',
        dot: 'bg-[#DC2626]',
      };
  }
}

/**
 * Dynamically calculates an entrepreneur's Cred Score (300 - 900)
 * from live transactions, budget discipline, readiness tasks,
 * learning modules, and startup venture completeness.
 */
export function calculateCredScore(
  entrepreneur: EntrepreneurProfile,
  transactions: Transaction[],
  budgets: BudgetCategory[],
  tasks: ReadinessTask[],
  modules: LearningModule[],
  startups: StartupProject[]
): CredScoreBreakdown {
  const entTx = transactions.filter((t) => t.entrepreneurId === entrepreneur.id);
  const entBudgets = budgets.filter((b) => b.entrepreneurId === entrepreneur.id);
  const entTasks = tasks.filter((t) => t.entrepreneurId === entrepreneur.id);
  const entStartups = startups.filter((s) => s.entrepreneurId === entrepreneur.id);

  // Recent 30-day or latest month cashflow snapshot (fallback to all tx normalized)
  const totalIncome = entTx
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = entTx
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  // Use average monthly approximation across active months in tx
  const uniqueMonths = new Set(entTx.map((t) => t.date.slice(0, 7)));
  const monthDivisor = Math.max(1, uniqueMonths.size);
  const monthlyIncome = Math.round(totalIncome / monthDivisor);
  const monthlyExpense = Math.round(totalExpense / monthDivisor);
  const netCashFlow = monthlyIncome - monthlyExpense;
  const savingsMarginPct =
    monthlyIncome > 0
      ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
      : monthlyExpense > 0
        ? -100
        : 0;

  const effectiveBurn = Math.max(5000, monthlyExpense - monthlyIncome > 0 ? monthlyExpense - monthlyIncome : entrepreneur.monthlyBurn * 0.45);
  const runwayMonths =
    netCashFlow >= 0
      ? Math.min(48, Math.round(entrepreneur.cashBalance / Math.max(12000, monthlyExpense * 0.35)))
      : Math.max(3, Math.round(entrepreneur.cashBalance / effectiveBurn));

  // 1. Cash Flow Health (0 - 100)
  const rawCashFlowScore =
    monthlyIncome === 0 && monthlyExpense === 0
      ? 55
      : Math.max(25, Math.min(100, 62 + savingsMarginPct * 0.85 + Math.min(18, runwayMonths * 0.6)));
  const cashFlowScore = Math.round(rawCashFlowScore);

  // 2. Budget Discipline (0 - 100)
  let budgetDisciplineScore = 76;
  if (entBudgets.length > 0) {
    const latestMonth = [...uniqueMonths].sort().at(-1) || '';
    const latestExpenses = entTx.filter(
      (t) => t.type === 'expense' && (!latestMonth || t.date.startsWith(latestMonth))
    );
    const ratios = entBudgets.map((b) => {
      const spent = latestExpenses
        .filter((t) => t.category === b.category)
        .reduce((sum, t) => sum + t.amount, 0);
      return b.monthlyLimit > 0 ? spent / b.monthlyLimit : 0;
    });
    const withinBudgetCount = ratios.filter((r) => r <= 1.0).length;
    const avgOvershoot =
      ratios.reduce((sum, r) => sum + Math.max(0, r - 1), 0) / entBudgets.length;
    budgetDisciplineScore = Math.round(
      Math.max(35, Math.min(100, (withinBudgetCount / entBudgets.length) * 95 + 5 - avgOvershoot * 40))
    );
  }

  // 3. Readiness Tasks Completion (0 - 100)
  let readinessTasksScore = 60;
  if (entTasks.length > 0) {
    const totalPoints = entTasks.reduce((sum, t) => sum + t.impactPoints, 0);
    const earnedPoints = entTasks
      .filter((t) => t.completed)
      .reduce((sum, t) => sum + t.impactPoints, 0);
    readinessTasksScore = Math.round((earnedPoints / Math.max(1, totalPoints)) * 100);
  }

  // 4. Financial Literacy Progress (0 - 100)
  const completedModulesCount = modules.filter((m) =>
    m.completedBy.includes(entrepreneur.id)
  ).length;
  const literacyScore =
    modules.length > 0
      ? Math.round(25 + (completedModulesCount / modules.length) * 75)
      : 60;

  // 5. Venture & Profile Completeness (0 - 100)
  const profileFieldsFilled = [
    entrepreneur.companyName,
    entrepreneur.bio,
    entrepreneur.location,
    entrepreneur.industry,
    entrepreneur.fundingRequirement > 0,
    entStartups.length > 0,
    entStartups.some((s) => s.mrr > 0),
  ].filter(Boolean).length;
  const ventureProfileScore = Math.round((profileFieldsFilled / 7) * 100);

  // Weighted composite (0 - 100) blended cleanly with entrepreneur baseline anchor
  const composite =
    cashFlowScore * 0.30 +
    budgetDisciplineScore * 0.20 +
    readinessTasksScore * 0.24 +
    literacyScore * 0.14 +
    ventureProfileScore * 0.12;

  // Map 0..100 into 360..885 range with subtle historical stability
  const calculated = Math.round(340 + composite * 5.45);
  const totalScore = Math.max(300, Math.min(900, calculated));
  const tier = getCredTier(totalScore);

  return {
    totalScore,
    tier,
    cashFlowScore,
    budgetDisciplineScore,
    readinessTasksScore,
    literacyScore,
    ventureProfileScore,
    monthlyIncome,
    monthlyExpense,
    netCashFlow,
    runwayMonths,
    savingsMarginPct,
  };
}

export function calculateInvestorMatch(
  investor: InvestorProfile,
  entrepreneur: EntrepreneurProfile,
  credScore: number
): number {
  let score = 58;
  if (investor.preferredIndustries.includes(entrepreneur.industry)) score += 20;
  if (investor.preferredStages.includes(entrepreneur.stage)) score += 11;
  if (
    entrepreneur.fundingRequirement >= investor.minTicket &&
    entrepreneur.fundingRequirement <= investor.maxTicket * 1.4
  ) {
    score += 7;
  }
  if (credScore >= 760) score += 4;
  else if (credScore >= 680) score += 2;
  return Math.min(98, Math.max(54, score));
}
