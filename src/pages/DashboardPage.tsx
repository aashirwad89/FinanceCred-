import React, { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  LuArrowRight,
  LuBookmark,
  LuBuilding2,
  LuCheck,
  LuCircleCheck,
  LuCircle,
  LuClock,
  LuGauge,
  LuHandshake,
  LuShieldCheck,
  LuTrendingUp,
  LuUserCheck,
  LuWallet,
  LuX,
} from 'react-icons/lu';
import { FiArrowUpRight } from 'react-icons/fi';
import { useApp } from '../context/AppContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { CredScoreGauge } from '../components/ui/CredScoreGauge';
import { AvatarBadge } from '../components/ui/AvatarBadge';
import { DemoBadge } from '../components/ui/DemoBadge';
import {
  calculateInvestorMatch,
  formatCurrency,
  formatTicketRange,
  getCredTierStyles,
} from '../utils/format';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    state,
    activeEntrepreneur,
    activeInvestor,
    activeCredScore,
    getEntrepreneurCredScore,
    toggleTaskCompletion,
    updateConnectionStatus,
    toggleBookmarkInvestor,
    toggleBookmarkStartup,
  } = useApp();

  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(containerRef, {
    selector: '[data-dash-reveal]',
    stagger: 0.06,
    y: 18,
    scrollTrigger: false,
    deps: [state.activeRole, state.activeEntrepreneurId, state.activeInvestorId],
    disabled: state.settings.reducedMotion,
  });

  // Monthly cash flow chart series for active entrepreneur
  const cashFlowSeries = useMemo(() => {
    const entTx = state.transactions.filter(
      (t) => t.entrepreneurId === activeEntrepreneur.id
    );
    const byMonth = new Map<string, { month: string; income: number; expense: number }>();
    for (const tx of entTx) {
      const key = tx.date.slice(0, 7);
      const label = new Date(`${key}-01T00:00:00`).toLocaleDateString('en-US', {
        month: 'short',
      });
      const prev = byMonth.get(key) || { month: label, income: 0, expense: 0 };
      if (tx.type === 'income') prev.income += tx.amount;
      else prev.expense += tx.amount;
      byMonth.set(key, prev);
    }
    return [...byMonth.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => ({ ...v, net: v.income - v.expense }));
  }, [state.transactions, activeEntrepreneur.id]);

  // Top matched investors for entrepreneur
  const matchedInvestors = useMemo(() => {
    return state.investors
      .map((inv) => ({
        investor: inv,
        match: calculateInvestorMatch(inv, activeEntrepreneur, activeCredScore.totalScore),
      }))
      .sort((a, b) => b.match - a.match)
      .slice(0, 4);
  }, [state.investors, activeEntrepreneur, activeCredScore.totalScore]);

  // Entrepreneur tasks & connections
  const entTasks = useMemo(
    () => state.tasks.filter((t) => t.entrepreneurId === activeEntrepreneur.id),
    [state.tasks, activeEntrepreneur.id]
  );

  const entConnections = useMemo(
    () => state.connections.filter((c) => c.entrepreneurId === activeEntrepreneur.id),
    [state.connections, activeEntrepreneur.id]
  );

  // Investor perspective computations
  const investorIncoming = useMemo(
    () =>
      state.connections.filter(
        (c) => c.investorId === activeInvestor.id && c.fromRole === 'entrepreneur'
      ),
    [state.connections, activeInvestor.id]
  );

  const industryDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of state.startups) {
      counts.set(s.industry, (counts.get(s.industry) || 0) + 1);
    }
    return [...counts.entries()].map(([industry, count]) => ({
      industry,
      count,
    }));
  }, [state.startups]);

  const adminFounderScores = useMemo(() => {
    return state.entrepreneurs.map((ent) => {
      const breakdown = getEntrepreneurCredScore(ent.id);
      return {
        name: ent.companyName.split(' ')[0],
        fullName: ent.companyName,
        founder: ent.name,
        score: breakdown.totalScore,
        tier: breakdown.tier,
        industry: ent.industry,
        funding: ent.fundingRequirement,
      };
    });
  }, [state.entrepreneurs, getEntrepreneurCredScore]);

  /* ===================== INVESTOR DASHBOARD ===================== */
  if (state.activeRole === 'investor') {
    const avgScore = Math.round(
      state.startups.reduce(
        (sum, s) => sum + getEntrepreneurCredScore(s.entrepreneurId).totalScore,
        0
      ) / Math.max(1, state.startups.length)
    );
    const pendingInbound = investorIncoming.filter((c) => c.status === 'pending');

    return (
      <div ref={containerRef} className="space-y-6">
        <div data-dash-reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
              Investor Deal Desk
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
              Welcome back, {activeInvestor.name}
            </h1>
            <p className="mt-1 text-sm text-[#5E6C80]">
              {activeInvestor.role} at {activeInvestor.firm} · Ticket{' '}
              {formatTicketRange(activeInvestor.minTicket, activeInvestor.maxTicket)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/app/startups')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#162947]"
            >
              Browse Deal Flow
              <LuArrowRight className="h-3.5 w-3.5 text-[#20B99A]" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/app/connections')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#0B172A] hover:bg-[#F4F3EE]"
            >
              Pipeline ({investorIncoming.length})
            </button>
          </div>
        </div>

        {/* Investor KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Active Demo Ventures',
              val: state.startups.length,
              sub: 'Across 7 core sectors',
              icon: LuBuilding2,
              accent: 'text-[#20B99A]',
            },
            {
              label: 'Avg Venture Cred Score',
              val: avgScore,
              suffix: ' / 900',
              sub: 'Live verified readiness',
              icon: LuGauge,
              accent: 'text-[#C4A362]',
            },
            {
              label: 'Pending Founder Requests',
              val: pendingInbound.length,
              sub: 'Awaiting partner review',
              icon: LuHandshake,
              accent: 'text-[#0B172A]',
            },
            {
              label: 'Bookmarked Ventures',
              val: state.bookmarkedStartupIds.length,
              sub: 'Saved to diligence watchlist',
              icon: LuBookmark,
              accent: 'text-[#20B99A]',
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} data-dash-reveal className="fc-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5E6C80]">{kpi.label}</span>
                  <Icon className={`h-4 w-4 ${kpi.accent}`} />
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold text-[#0B172A]">
                  <AnimatedCounter value={kpi.val} suffix={kpi.suffix || ''} />
                </p>
                <p className="mt-1 text-xs text-[#8794A6]">{kpi.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Incoming Founder Connection Requests */}
          <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-[#0B172A]">
                  Incoming Founder Introductions
                </h2>
                <p className="text-xs text-[#5E6C80]">
                  Accept or decline live — updates sync across founder dashboards
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/app/connections')}
                className="text-xs font-semibold text-[#20B99A] hover:text-[#16977D]"
              >
                View all
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {investorIncoming.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#E6E4DC] p-6 text-center text-xs text-[#8794A6]">
                  No founder requests for {activeInvestor.name} yet. Switch to Entrepreneur to send one!
                </p>
              ) : (
                investorIncoming.map((req) => {
                  const startup = state.startups.find((s) => s.id === req.startupId);
                  const founder = state.entrepreneurs.find((e) => e.id === req.entrepreneurId);
                  const score = getEntrepreneurCredScore(req.entrepreneurId);
                  return (
                    <div
                      key={req.id}
                      className="rounded-xl border border-[#ECEAE2] bg-[#FAFAF7]/70 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <AvatarBadge
                            initials={founder?.avatarInitials || 'FN'}
                            tone={founder?.avatarTone || 'emerald'}
                            size="sm"
                          />
                          <div>
                            <p className="font-display text-sm font-semibold text-[#0B172A]">
                              {startup?.name || 'Venture'}{' '}
                              <span className="font-normal text-[#5E6C80]">
                                · {founder?.name}
                              </span>
                            </p>
                            <p className="text-xs text-[#5E6C80]">
                              {startup?.industry} · {startup?.stage} · Cred{' '}
                              <span className="font-mono font-semibold text-[#117864]">
                                {score.totalScore}
                              </span>
                            </p>
                          </div>
                        </div>

                        {req.status === 'pending' ? (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateConnectionStatus(req.id, 'accepted')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#20B99A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#16977D]"
                            >
                              <LuCheck className="h-3.5 w-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateConnectionStatus(req.id, 'declined')}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E6C80] hover:border-[#DC2626]/40 hover:text-[#DC2626]"
                            >
                              <LuX className="h-3.5 w-3.5" />
                              Decline
                            </button>
                          </div>
                        ) : (
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                              req.status === 'accepted'
                                ? 'border-[#BCEBE0] bg-[#ECF9F6] text-[#117864]'
                                : 'border-[#E6E4DC] bg-[#F4F3EE] text-[#5E6C80]'
                            }`}
                          >
                            {req.status}
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                        “{req.note}”
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Sector Deal Distribution Chart */}
          <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Deal Flow by Sector
            </h2>
            <p className="text-xs text-[#5E6C80]">
              Active fictional ventures indexed by Cred Score
            </p>
            <div className="mt-4 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={industryDistribution}
                  margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE2" vertical={false} />
                  <XAxis
                    dataKey="industry"
                    tick={{ fontSize: 11, fill: '#5E6C80' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#8794A6' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E4DC',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={34}>
                    {industryDistribution.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={idx % 2 === 0 ? '#0B172A' : '#20B99A'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* High-Cred Startups Watchlist */}
        <div data-dash-reveal className="fc-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Top Cred-Rated Demo Startups
              </h2>
              <p className="text-xs text-[#5E6C80]">
                Ranked dynamically by live financial readiness
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/startups')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B172A] hover:text-[#20B99A]"
            >
              All ventures <FiArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {state.startups.slice(0, 3).map((st) => {
              const score = getEntrepreneurCredScore(st.entrepreneurId);
              const saved = state.bookmarkedStartupIds.includes(st.id);
              return (
                <div
                  key={st.id}
                  className="rounded-xl border border-[#ECEAE2] bg-[#FAFAF7]/70 p-4 transition-colors hover:border-[#D5D2C8]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#20B99A]">
                        {st.industry} · {st.stage}
                      </span>
                      <h3 className="mt-1 font-display text-sm font-semibold text-[#0B172A]">
                        {st.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkStartup(st.id)}
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark startup'}
                      className={`rounded-md p-1.5 transition-colors ${
                        saved
                          ? 'bg-[#FBF7EE] text-[#C4A362]'
                          : 'text-[#8794A6] hover:bg-white hover:text-[#0B172A]'
                      }`}
                    >
                      <LuBookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-[#5E6C80]">{st.tagline}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#ECEAE2] pt-3 font-mono text-xs">
                    <span className="text-[#0B172A]">
                      {formatCurrency(st.mrr, true)} MRR
                    </span>
                    <span className="font-semibold text-[#117864]">
                      Cred {score.totalScore}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* ===================== ADMIN / EVALUATOR DASHBOARD ===================== */
  if (state.activeRole === 'admin') {
    const totalCapital = state.startups.reduce((s, x) => s + x.fundingRequirement, 0);
    const acceptedConnections = state.connections.filter((c) => c.status === 'accepted').length;

    return (
      <div ref={containerRef} className="space-y-6">
        <div data-dash-reveal className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C4A362]">
              Platform Oversight & Evaluation
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
              Finance Cred Ecosystem Overview
            </h1>
            <p className="mt-1 text-sm text-[#5E6C80]">
              Live governance summary across all fictional entrepreneurs, investors, and startups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/app/settings')}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#0B172A] hover:bg-[#F4F3EE] sm:self-auto"
          >
            <LuShieldCheck className="h-4 w-4 text-[#20B99A]" />
            Manage Demo Controls
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Active Founders', value: state.entrepreneurs.length, sub: 'Complete profiles seeded', icon: LuUserCheck },
            { label: 'Demo Investors', value: state.investors.length, sub: 'Global fictional network', icon: LuHandshake },
            { label: 'Capital Sought (Demo)', value: Math.round(totalCapital / 1_000_000 * 10) / 10, prefix: '$', suffix: 'M', decimals: 1, sub: `Across ${state.startups.length} ventures`, icon: LuWallet },
            { label: 'Accepted Intros', value: acceptedConnections, sub: `${state.connections.length} total requests`, icon: LuCircleCheck },
          ].map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} data-dash-reveal className="fc-card p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5E6C80]">{k.label}</span>
                  <Icon className="h-4 w-4 text-[#20B99A]" />
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold text-[#0B172A]">
                  <AnimatedCounter
                    value={k.value}
                    prefix={k.prefix}
                    suffix={k.suffix}
                    decimals={k.decimals || 0}
                  />
                </p>
                <p className="mt-1 text-xs text-[#8794A6]">{k.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-7">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Live Cred Score Comparison Across Founders
            </h2>
            <p className="text-xs text-[#5E6C80]">
              Recalculates dynamically as financial data or readiness tasks change
            </p>
            <div className="mt-5 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adminFounderScores} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5E6C80' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[300, 900]} tick={{ fontSize: 11, fill: '#8794A6' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #E6E4DC',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {adminFounderScores.map((entry, idx) => (
                      <Cell key={idx} fill={entry.score >= 780 ? '#20B99A' : '#0B172A'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Recent Platform Activity
            </h2>
            <div className="mt-4 space-y-3.5">
              {state.activities.slice(0, 6).map((act) => (
                <div key={act.id} className="flex items-start gap-3 text-xs">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#20B99A]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[#0B172A]">
                      <span className="font-semibold">{act.actorName}</span> {act.action}{' '}
                      <span className="font-medium text-[#117864]">{act.target}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8794A6]">{act.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DemoBadge />
      </div>
    );
  }

  /* ===================== ENTREPRENEUR EXECUTIVE DASHBOARD ===================== */
  const tierStyles = getCredTierStyles(activeCredScore.tier);
  const completedTasksCount = entTasks.filter((t) => t.completed).length;

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Header */}
      <div
        data-dash-reveal
        className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
              Founder Executive Workspace
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tierStyles.bg} ${tierStyles.text} ${tierStyles.border}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${tierStyles.dot}`} />
              {activeCredScore.tier}
            </span>
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
            {activeEntrepreneur.companyName}
          </h1>
          <p className="mt-1 text-sm text-[#5E6C80]">
            {activeEntrepreneur.name} · {activeEntrepreneur.industry} ({activeEntrepreneur.stage}) ·{' '}
            {activeEntrepreneur.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/app/financials')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E4DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B172A] transition-colors hover:border-[#D2CFC4] hover:bg-[#F4F3EE]"
          >
            <LuWallet className="h-3.5 w-3.5 text-[#20B99A]" />
            Record Transaction
          </button>
          <button
            type="button"
            onClick={() => navigate('/app/investors')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172B49]"
          >
            Match Investors
            <LuArrowRight className="h-3.5 w-3.5 text-[#20B99A]" />
          </button>
        </div>
      </div>

      {/* Primary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div data-dash-reveal className="fc-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6C80]">Live Cred Score</span>
            <LuGauge className="h-4 w-4 text-[#20B99A]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <AnimatedCounter
              value={activeCredScore.totalScore}
              className="font-mono text-2xl font-semibold text-[#0B172A]"
            />
            <span className="font-mono text-xs text-[#8794A6]">/ 900</span>
          </div>
          <p className="mt-1 text-xs text-[#117864]">
            {completedTasksCount}/{entTasks.length} readiness milestones done
          </p>
        </div>

        <div data-dash-reveal className="fc-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6C80]">Avg Monthly Net Flow</span>
            <LuTrendingUp className="h-4 w-4 text-[#20B99A]" />
          </div>
          <p
            className={`mt-3 font-mono text-2xl font-semibold ${
              activeCredScore.netCashFlow >= 0 ? 'text-[#0B172A]' : 'text-[#DC2626]'
            }`}
          >
            <AnimatedCounter
              value={activeCredScore.netCashFlow}
              formatter={(v) => `${v >= 0 ? '+' : ''}${formatCurrency(v)}`}
            />
          </p>
          <p className="mt-1 text-xs text-[#5E6C80]">
            {formatCurrency(activeCredScore.monthlyIncome, true)} in ·{' '}
            {formatCurrency(activeCredScore.monthlyExpense, true)} out
          </p>
        </div>

        <div data-dash-reveal className="fc-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6C80]">Operating Runway</span>
            <LuClock className="h-4 w-4 text-[#C4A362]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold text-[#0B172A]">
            <AnimatedCounter value={activeCredScore.runwayMonths} suffix=" mos" />
          </p>
          <p className="mt-1 text-xs text-[#5E6C80]">
            Treasury balance {formatCurrency(activeEntrepreneur.cashBalance, true)}
          </p>
        </div>

        <div data-dash-reveal className="fc-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#5E6C80]">Investor Pipeline</span>
            <LuHandshake className="h-4 w-4 text-[#0B172A]" />
          </div>
          <p className="mt-3 font-mono text-2xl font-semibold text-[#0B172A]">
            <AnimatedCounter value={entConnections.length} suffix=" active" />
          </p>
          <p className="mt-1 text-xs text-[#5E6C80]">
            {entConnections.filter((c) => c.status === 'accepted').length} accepted ·{' '}
            {state.bookmarkedInvestorIds.length} bookmarked
          </p>
        </div>
      </div>

      {/* Main Analytics + Cred Score Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Cash Flow Chart */}
        <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Cash-Flow Performance
              </h2>
              <p className="text-xs text-[#5E6C80]">
                Monthly inflows versus operating expenses (live from ledger)
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#334155]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#20B99A]" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#334155]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0B172A]" />
                Expenses
              </span>
            </div>
          </div>

          <div className="mt-5 h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={cashFlowSeries}
                margin={{ top: 10, right: 10, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="incomeTint" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#20B99A" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#20B99A" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="expenseTint" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B172A" stopOpacity={0.09} />
                    <stop offset="95%" stopColor="#0B172A" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ECEAE2" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#5E6C80' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                  tick={{ fontSize: 11, fill: '#8794A6' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E6E4DC',
                    borderRadius: '10px',
                    boxShadow: '0 8px 24px -8px rgba(11,23,42,0.12)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  name="Income"
                  stroke="#20B99A"
                  strokeWidth={2.2}
                  fill="url(#incomeTint)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Expenses"
                  stroke="#0B172A"
                  strokeWidth={2}
                  fill="url(#expenseTint)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Cred Score Live Widget */}
        <div data-dash-reveal className="fc-card min-w-0 flex flex-col justify-between p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Cred Score Index
            </h2>
            <button
              type="button"
              onClick={() => navigate('/app/cred-score')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#20B99A] hover:text-[#16977D]"
            >
              Details <FiArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="my-4 flex justify-center">
            <CredScoreGauge
              score={activeCredScore.totalScore}
              tier={activeCredScore.tier}
              size={180}
            />
          </div>

          <div className="space-y-2.5 border-t border-[#F0EEE6] pt-4 text-xs">
            {[
              { label: 'Cash-Flow Health', val: activeCredScore.cashFlowScore },
              { label: 'Budget Discipline', val: activeCredScore.budgetDisciplineScore },
              { label: 'Readiness Tasks', val: activeCredScore.readinessTasksScore },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <span className="text-[#5E6C80]">{item.label}</span>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#ECEAE2]">
                    <div
                      className="h-full rounded-full bg-[#20B99A] transition-all duration-500"
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono font-medium text-[#0B172A]">
                    {item.val}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks + Matched Investors + Activity Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Financial Readiness Tasks */}
        <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Financial Readiness Tasks
              </h2>
              <p className="text-xs text-[#5E6C80]">
                Toggle tasks to recalculate your Cred Score live
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/cred-score')}
              className="text-xs font-semibold text-[#20B99A] hover:text-[#16977D]"
            >
              Manage
            </button>
          </div>

          <div className="mt-4 space-y-2.5">
            {entTasks.slice(0, 5).map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleTaskCompletion(task.id)}
                className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all ${
                  task.completed
                    ? 'border-[#ECEAE2] bg-[#FAFAF7] opacity-80'
                    : 'border-[#E6E4DC] bg-white hover:border-[#20B99A]'
                }`}
              >
                {task.completed ? (
                  <LuCircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#20B99A]" />
                ) : (
                  <LuCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#8794A6]" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs font-medium ${
                      task.completed ? 'line-through text-[#8794A6]' : 'text-[#0B172A]'
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[#8794A6]">
                    <span>{task.category}</span>
                    <span>·</span>
                    <span className="font-mono text-[#117864]">+{task.impactPoints} pts</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recommended Investors */}
        <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B172A]">
                Recommended Investors
              </h2>
              <p className="text-xs text-[#5E6C80]">Fictional thesis-aligned matches</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/app/investors')}
              className="text-xs font-semibold text-[#20B99A] hover:text-[#16977D]"
            >
              Directory
            </button>
          </div>

          <div className="mt-4 space-y-3">
            {matchedInvestors.map(({ investor, match }) => {
              const saved = state.bookmarkedInvestorIds.includes(investor.id);
              return (
                <div
                  key={investor.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#ECEAE2] bg-[#FAFAF7]/70 p-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <AvatarBadge
                      initials={investor.avatarInitials}
                      tone={investor.avatarTone}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#0B172A]">
                        {investor.name}
                      </p>
                      <p className="truncate text-[11px] text-[#5E6C80]">
                        {investor.firm} · {formatTicketRange(investor.minTicket, investor.maxTicket)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="rounded-md bg-[#ECF9F6] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#117864]">
                      {match}%
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkInvestor(investor.id)}
                      aria-label={saved ? 'Remove bookmark' : 'Bookmark investor'}
                      className={`rounded p-1 transition-colors ${
                        saved ? 'text-[#C4A362]' : 'text-[#8794A6] hover:text-[#0B172A]'
                      }`}
                    >
                      <LuBookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div data-dash-reveal className="fc-card min-w-0 p-5 sm:p-6 lg:col-span-3">
          <h2 className="font-display text-base font-semibold text-[#0B172A]">
            Recent Activity
          </h2>
          <p className="text-xs text-[#5E6C80]">Live ledger & network events</p>
          <div className="mt-4 space-y-3.5">
            {state.activities.slice(0, 5).map((act) => (
              <div key={act.id} className="flex items-start gap-2.5 text-xs">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#20B99A]" />
                <div className="min-w-0">
                  <p className="leading-snug text-[#334155]">
                    <span className="font-semibold text-[#0B172A]">{act.actorName}</span>{' '}
                    {act.action}{' '}
                    <span className="font-medium text-[#0B172A]">{act.target}</span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8794A6]">{act.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DemoBadge />
    </div>
  );
};
