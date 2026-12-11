import React, { useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  LuArrowDownLeft,
  LuArrowUpRight,
  LuPencil,
  LuPlus,
  LuSearch,
  LuTrash2,
  LuWallet,
} from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { Transaction, TransactionCategory, TransactionType } from '../types';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { ModalDialog } from '../components/ui/ModalDialog';
import { formatCurrency, formatShortDate } from '../utils/format';

const CATEGORIES: TransactionCategory[] = [
  'SaaS Subscriptions',
  'Enterprise Contracts',
  'Advisory & Services',
  'Grant & Credits',
  'Payroll & Talent',
  'Cloud & Infrastructure',
  'Growth & Marketing',
  'Legal & Compliance',
  'Operations & Office',
];

const CHART_PALETTE = ['#0B172A', '#20B99A', '#C4A362', '#475569', '#0F766E'];

interface TxFormState {
  date: string;
  description: string;
  counterparty: string;
  category: TransactionCategory;
  type: TransactionType;
  amount: string;
  status: 'cleared' | 'pending';
}

const DEFAULT_FORM: TxFormState = {
  date: '2026-12-11',
  description: '',
  counterparty: '',
  category: 'SaaS Subscriptions',
  type: 'income',
  amount: '',
  status: 'cleared',
};

export const FinancialsPage: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeCredScore,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateBudgetLimit,
  } = useApp();

  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(containerRef, {
    selector: '[data-fin-reveal]',
    stagger: 0.06,
    y: 16,
    scrollTrigger: false,
    disabled: state.settings.reducedMotion,
  });

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [form, setForm] = useState<TxFormState>(DEFAULT_FORM);
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [budgetDraft, setBudgetDraft] = useState<string>('');

  const entTransactions = useMemo(
    () =>
      state.transactions
        .filter((t) => t.entrepreneurId === activeEntrepreneur.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions, activeEntrepreneur.id]
  );

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entTransactions.filter((t) => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      if (
        q &&
        !t.description.toLowerCase().includes(q) &&
        !t.counterparty.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [entTransactions, search, typeFilter, categoryFilter]);

  const totalIncome = useMemo(
    () => entTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    [entTransactions]
  );

  const totalExpense = useMemo(
    () => entTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    [entTransactions]
  );

  const monthlyBarData = useMemo(() => {
    const map = new Map<string, { month: string; income: number; expense: number }>();
    for (const tx of entTransactions) {
      const ym = tx.date.slice(0, 7);
      const label = new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
      });
      const entry = map.get(ym) || { month: label, income: 0, expense: 0 };
      if (tx.type === 'income') entry.income += tx.amount;
      else entry.expense += tx.amount;
      map.set(ym, entry);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
  }, [entTransactions]);

  const latestMonth = useMemo(() => {
    const months = [...new Set(entTransactions.map((t) => t.date.slice(0, 7)))].sort();
    return months.at(-1) || '2026-12';
  }, [entTransactions]);

  const expenseBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of entTransactions) {
      if (tx.type === 'expense' && tx.date.startsWith(latestMonth)) {
        map.set(tx.category, (map.get(tx.category) || 0) + tx.amount);
      }
    }
    return [...map.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [entTransactions, latestMonth]);

  const entBudgets = useMemo(
    () => state.budgets.filter((b) => b.entrepreneurId === activeEntrepreneur.id),
    [state.budgets, activeEntrepreneur.id]
  );

  const openAddModal = () => {
    setEditingTx(null);
    setForm(DEFAULT_FORM);
    setModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setEditingTx(tx);
    setForm({
      date: tx.date,
      description: tx.description,
      counterparty: tx.counterparty,
      category: tx.category,
      type: tx.type,
      amount: String(tx.amount),
      status: tx.status,
    });
    setModalOpen(true);
  };

  const handleSaveTx = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(form.amount);
    if (!form.description.trim() || !form.counterparty.trim() || !numericAmount || numericAmount <= 0) {
      return;
    }

    if (editingTx) {
      updateTransaction(editingTx.id, {
        date: form.date,
        description: form.description.trim(),
        counterparty: form.counterparty.trim(),
        category: form.category,
        type: form.type,
        amount: numericAmount,
        status: form.status,
      });
    } else {
      addTransaction({
        entrepreneurId: activeEntrepreneur.id,
        date: form.date,
        description: form.description.trim(),
        counterparty: form.counterparty.trim(),
        category: form.category,
        type: form.type,
        amount: numericAmount,
        status: form.status,
      });
    }
    setModalOpen(false);
  };

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div
        data-fin-reveal
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
            Treasury & Financial Ledger
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
            Cash Flow & Budget Controls
          </h1>
          <p className="mt-1 text-sm text-[#5E6C80]">
            Operating ledger for <strong className="text-[#0B172A]">{activeEntrepreneur.companyName}</strong> — changes recalculate your Cred Score ({activeCredScore.totalScore}/900) instantly.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B172A] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#172B49]"
        >
          <LuPlus className="h-4 w-4 text-[#20B99A]" />
          Add Transaction
        </button>
      </div>

      {/* Financial Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div data-fin-reveal className="fc-card p-5">
          <span className="text-xs font-medium text-[#5E6C80]">Total Recorded Inflows</span>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#117864]">
            <AnimatedCounter value={totalIncome} formatter={(v) => formatCurrency(v)} />
          </p>
          <p className="mt-1 text-xs text-[#8794A6]">
            Avg {formatCurrency(activeCredScore.monthlyIncome)}/mo
          </p>
        </div>

        <div data-fin-reveal className="fc-card p-5">
          <span className="text-xs font-medium text-[#5E6C80]">Total Operating Outflows</span>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B172A]">
            <AnimatedCounter value={totalExpense} formatter={(v) => formatCurrency(v)} />
          </p>
          <p className="mt-1 text-xs text-[#8794A6]">
            Avg {formatCurrency(activeCredScore.monthlyExpense)}/mo
          </p>
        </div>

        <div data-fin-reveal className="fc-card p-5">
          <span className="text-xs font-medium text-[#5E6C80]">Net Operating Margin</span>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B172A]">
            <AnimatedCounter value={activeCredScore.savingsMarginPct} suffix="%" />
          </p>
          <p className="mt-1 text-xs text-[#8794A6]">
            Cash-flow health {activeCredScore.cashFlowScore}/100
          </p>
        </div>

        <div data-fin-reveal className="fc-card p-5">
          <span className="text-xs font-medium text-[#5E6C80]">Budget Adherence</span>
          <p className="mt-2 font-mono text-2xl font-semibold text-[#0B172A]">
            <AnimatedCounter value={activeCredScore.budgetDisciplineScore} suffix="%" />
          </p>
          <p className="mt-1 text-xs text-[#8794A6]">
            Active month: {latestMonth}
          </p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div data-fin-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-7">
          <h2 className="font-display text-base font-semibold text-[#0B172A]">
            Monthly Income vs Expense
          </h2>
          <p className="text-xs text-[#5E6C80]">Comparative cash cadence across active months</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyBarData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE2" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5E6C80' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} tick={{ fontSize: 11, fill: '#8794A6' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => formatCurrency(v)}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6E4DC',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="income" name="Income" fill="#20B99A" radius={[5, 5, 0, 0]} maxBarSize={24} />
                <Bar dataKey="expense" name="Expenses" fill="#0B172A" radius={[5, 5, 0, 0]} maxBarSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Allocation Donut */}
        <div data-fin-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-5">
          <h2 className="font-display text-base font-semibold text-[#0B172A]">
            Latest Month Spend Mix ({latestMonth})
          </h2>
          <p className="text-xs text-[#5E6C80]">Distribution by operating budget category</p>

          <div className="mt-3 grid items-center gap-4 sm:grid-cols-2">
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={3}
                  >
                    {expenseBreakdown.map((_, idx) => (
                      <Cell key={idx} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => formatCurrency(v)}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E4DC',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 text-xs">
              {expenseBreakdown.map((item, idx) => (
                <div key={item.name} className="flex items-center justify-between gap-2">
                  <span className="inline-flex min-w-0 items-center gap-2 text-[#334155]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="font-mono font-medium text-[#0B172A]">
                    {formatCurrency(item.value, true)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Budget Guardrails */}
      <div data-fin-reveal className="fc-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Monthly Budget Guardrails ({latestMonth})
            </h2>
            <p className="text-xs text-[#5E6C80]">
              Click any cap to adjust monthly allocation — impacts Budget Discipline pillar
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {entBudgets.map((b) => {
            const spent = entTransactions
              .filter(
                (t) =>
                  t.type === 'expense' &&
                  t.category === b.category &&
                  t.date.startsWith(latestMonth)
              )
              .reduce((s, t) => s + t.amount, 0);
            const pct = Math.min(100, Math.round((spent / Math.max(1, b.monthlyLimit)) * 100));
            const over = spent > b.monthlyLimit;
            const isEditing = editingBudgetId === b.id;

            return (
              <div
                key={b.id}
                className="rounded-xl border border-[#ECEAE2] bg-[#FAFAF7]/75 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0B172A]">{b.category}</span>
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const val = Number(budgetDraft);
                        if (val > 0) updateBudgetLimit(b.id, val);
                        setEditingBudgetId(null);
                      }}
                      className="flex items-center gap-1"
                    >
                      <input
                        type="number"
                        min={500}
                        step={500}
                        value={budgetDraft}
                        onChange={(e) => setBudgetDraft(e.target.value)}
                        className="w-20 rounded border border-[#20B99A] bg-white px-2 py-0.5 font-mono text-xs"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="rounded bg-[#0B172A] px-2 py-0.5 text-[11px] font-medium text-white"
                      >
                        Save
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBudgetId(b.id);
                        setBudgetDraft(String(b.monthlyLimit));
                      }}
                      className="inline-flex items-center gap-1 font-mono text-xs text-[#5E6C80] hover:text-[#20B99A]"
                    >
                      Cap {formatCurrency(b.monthlyLimit, true)}
                      <LuPencil className="h-3 w-3" />
                    </button>
                  )}
                </div>
                <div className="mt-2.5 flex items-baseline justify-between font-mono text-xs">
                  <span className={over ? 'font-semibold text-[#DC2626]' : 'text-[#0B172A]'}>
                    {formatCurrency(spent)} spent
                  </span>
                  <span className={over ? 'font-semibold text-[#DC2626]' : 'text-[#5E6C80]'}>
                    {Math.round((spent / Math.max(1, b.monthlyLimit)) * 100)}%
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DC]">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: over ? '#DC2626' : b.allocatedColor,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div data-fin-reveal className="fc-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-[#ECEAE2] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <LuWallet className="h-4 w-4 text-[#20B99A]" />
            <h2 id="ledger-table-caption" className="font-display text-base font-semibold text-[#0B172A]">
              Operating Ledger ({filteredTransactions.length})
            </h2>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8794A6]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ledger..."
                className="fc-input pl-8 sm:w-48"
              />
            </div>

            <select
              aria-label="Filter by transaction type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
              className="fc-input sm:w-32"
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="fc-input sm:w-44"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between border-b border-[#F0EEE6] bg-[#FAFAF7]/70 px-5 py-2 text-[11px] text-[#8794A6] md:hidden">
          <span>Scroll horizontally to inspect all ledger columns</span>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="ledger-table-caption"
          className="fc-table-wrapper"
        >
          <table className="fc-table min-w-[700px]">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description & Counterparty</th>
                <th>Category</th>
                <th>Status</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#8794A6]">
                    No transactions match your current filter.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="whitespace-nowrap font-mono text-xs text-[#5E6C80]">
                      {formatShortDate(tx.date)}
                    </td>
                    <td>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${
                            tx.type === 'income'
                              ? 'bg-[#ECF9F6] text-[#117864]'
                              : 'bg-[#F4F3EE] text-[#334155]'
                          }`}
                        >
                          {tx.type === 'income' ? (
                            <LuArrowDownLeft className="h-3.5 w-3.5" />
                          ) : (
                            <LuArrowUpRight className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-[#0B172A]">{tx.description}</p>
                          <p className="text-xs text-[#8794A6]">{tx.counterparty}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-flex rounded-md border border-[#E6E4DC] bg-[#FAFAF7] px-2 py-0.5 text-xs text-[#475569]">
                        {tx.category}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                          tx.status === 'cleared'
                            ? 'bg-[#ECF9F6] text-[#117864]'
                            : 'bg-[#FBF7EE] text-[#8C6D32]'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            tx.status === 'cleared' ? 'bg-[#20B99A]' : 'bg-[#C4A362]'
                          }`}
                        />
                        {tx.status}
                      </span>
                    </td>
                    <td
                      className={`whitespace-nowrap text-right font-mono font-semibold ${
                        tx.type === 'income' ? 'text-[#117864]' : 'text-[#0B172A]'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(tx)}
                          aria-label={`Edit ${tx.description}`}
                          className="rounded-md p-1.5 text-[#5E6C80] hover:bg-[#F4F3EE] hover:text-[#0B172A]"
                        >
                          <LuPencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTransaction(tx.id)}
                          aria-label={`Delete ${tx.description}`}
                          className="rounded-md p-1.5 text-[#5E6C80] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                        >
                          <LuTrash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Transaction Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTx ? 'Edit Transaction' : 'Record New Transaction'}
        subtitle="Ledger entries automatically recalculate cash flow, budget utilization, and Cred Score."
      >
        <form id="tx-form" onSubmit={handleSaveTx} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as TransactionType })}
                className="fc-input"
              >
                <option value="income">Income (Inflow)</option>
                <option value="expense">Expense (Outflow)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="fc-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Description</label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g. Q4 Enterprise Subscription Renewal"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="fc-input"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Counterparty</label>
              <input
                type="text"
                required
                placeholder="e.g. Stripe / AWS / Gusto"
                value={form.counterparty}
                onChange={(e) => setForm({ ...form, counterparty: e.target.value })}
                className="fc-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Amount (USD)</label>
              <input
                type="number"
                required
                min={1}
                step="1"
                placeholder="12500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="fc-input font-mono"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as TransactionCategory })
                }
                className="fc-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'cleared' | 'pending' })
                }
                className="fc-input"
              >
                <option value="cleared">Cleared</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#5E6C80] hover:bg-[#FAFAF7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
            >
              {editingTx ? 'Save Changes' : 'Record Transaction'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
