import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LuArrowRight,
  LuBookOpen,
  LuBuilding2,
  LuCheck,
  LuGauge,
  LuHandshake,
  LuMenu,
  LuShieldCheck,
  LuSparkles,
  LuTrendingUp,
  LuUserCheck,
  LuWallet,
  LuX,
} from 'react-icons/lu';
import { FiArrowUpRight, FiCheckCircle } from 'react-icons/fi';
import { HiOutlineBuildingLibrary, HiOutlineSparkles } from 'react-icons/hi2';
import { useApp } from '../context/AppContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { BrandLogo } from '../components/layout/BrandLogo';
import { CredScoreGauge } from '../components/ui/CredScoreGauge';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { AvatarBadge } from '../components/ui/AvatarBadge';
import { DemoBadge } from '../components/ui/DemoBadge';
import { formatCurrency, formatTicketRange } from '../utils/format';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { state, setRole, getEntrepreneurCredScore } = useApp();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const metricsRef = useRef<HTMLElement | null>(null);
  const featuresRef = useRef<HTMLElement | null>(null);
  const startupsRef = useRef<HTMLElement | null>(null);
  const investorsRef = useRef<HTMLElement | null>(null);
  const methodologyRef = useRef<HTMLElement | null>(null);

  useGsapReveal(heroRef, {
    selector: '[data-hero-reveal]',
    stagger: 0.09,
    y: 26,
    duration: 0.72,
    scrollTrigger: false,
  });

  useGsapReveal(metricsRef, {
    selector: '[data-metric-reveal]',
    stagger: 0.08,
    y: 18,
  });

  useGsapReveal(featuresRef, {
    selector: '[data-feature-card]',
    stagger: 0.1,
    y: 24,
  });

  useGsapReveal(startupsRef, {
    selector: '[data-startup-card]',
    stagger: 0.09,
    y: 22,
  });

  useGsapReveal(investorsRef, {
    selector: '[data-investor-card]',
    stagger: 0.08,
    y: 20,
  });

  useGsapReveal(methodologyRef, {
    selector: '[data-method-reveal]',
    stagger: 0.08,
    y: 20,
  });

  const launchWorkspace = (role: 'entrepreneur' | 'investor' | 'admin') => {
    setRole(role);
    navigate('/app/dashboard');
  };

  const featuredEnt = state.entrepreneurs[0];
  const featuredScore = getEntrepreneurCredScore(featuredEnt.id);
  const totalFundingSought = state.startups.reduce(
    (sum, s) => sum + s.fundingRequirement,
    0
  );

  const capabilities = [
    {
      icon: LuWallet,
      tag: 'Treasury & Ledger',
      title: 'Institutional Cash-Flow Ledger',
      desc: 'Track monthly operating inflows, burn velocity, and category budgets with real-time margin visibility modeled after modern private banking.',
    },
    {
      icon: LuGauge,
      tag: 'Cred Score Engine',
      title: 'Dynamic 300–900 Credibility Index',
      desc: 'Every cleared transaction, budget adherence check, readiness milestone, and completed academy module recalculates your investor-facing Cred Score live.',
    },
    {
      icon: LuUserCheck,
      tag: 'Capital Matching',
      title: 'Thesis-Aligned Investor Discovery',
      desc: 'Filter fictional institutional investors by ticket size, sector thesis, geography, and stage—then send structured deal-room introductions.',
    },
    {
      icon: LuBookOpen,
      tag: 'Founder Readiness',
      title: 'Due Diligence & Financial Academy',
      desc: 'Bridge the gap between early traction and Series A rigor with interactive readiness checklists and concise CFO-grade financial modules.',
    },
  ];

  const pillars = [
    { label: 'Cash-Flow Health & Runway', weight: '30%', score: featuredScore.cashFlowScore },
    { label: 'Financial Readiness Milestones', weight: '24%', score: featuredScore.readinessTasksScore },
    { label: 'Budget Discipline & Variance', weight: '20%', score: featuredScore.budgetDisciplineScore },
    { label: 'Founder Financial Literacy', weight: '14%', score: featuredScore.literacyScore },
    { label: 'Venture & Data-Room Completeness', weight: '12%', score: featuredScore.ventureProfileScore },
  ];

  return (
    <div className="min-h-dvh bg-[#FAFAF7] text-[#0B172A]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-[#E6E4DC] bg-[#FAFAF7]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="focus-visible:outline-2 focus-visible:outline-[#20B99A] rounded-lg">
            <BrandLogo />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#5E6C80] md:flex" aria-label="Landing navigation">
            <a href="#platform" className="transition-colors hover:text-[#0B172A]">Platform</a>
            <a href="#startups" className="transition-colors hover:text-[#0B172A]">Ventures</a>
            <a href="#investors" className="transition-colors hover:text-[#0B172A]">Investors</a>
            <a href="#cred-score" className="transition-colors hover:text-[#0B172A]">Cred Score</a>
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            <button
              type="button"
              onClick={() => launchWorkspace('investor')}
              className="rounded-lg border border-[#E6E4DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B172A] transition-colors hover:border-[#D2CFC4] hover:bg-[#F4F3EE]"
            >
              Investor Desk
            </button>
            <button
              type="button"
              onClick={() => launchWorkspace('entrepreneur')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172B49]"
            >
              Open Workspace
              <LuArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileNavOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6E4DC] bg-white text-[#0B172A] md:hidden"
          >
            {mobileNavOpen ? <LuX className="h-4 w-4" /> : <LuMenu className="h-4 w-4" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t border-[#E6E4DC] bg-white md:hidden"
            >
              <div className="flex flex-col space-y-1 px-4 py-4">
                <a href="#platform" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#FAFAF7]">Platform</a>
                <a href="#startups" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#FAFAF7]">Featured Ventures</a>
                <a href="#investors" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#FAFAF7]">Investor Network</a>
                <a href="#cred-score" onClick={() => setMobileNavOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#334155] hover:bg-[#FAFAF7]">Cred Score Engine</a>
                <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-[#ECEAE2]">
                  <button
                    type="button"
                    onClick={() => launchWorkspace('entrepreneur')}
                    className="rounded-lg bg-[#0B172A] px-3 py-2.5 text-xs font-semibold text-white"
                  >
                    Founder App
                  </button>
                  <button
                    type="button"
                    onClick={() => launchWorkspace('investor')}
                    className="rounded-lg border border-[#E6E4DC] bg-[#FAFAF7] px-3 py-2.5 text-xs font-semibold text-[#0B172A]"
                  >
                    Investor Desk
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        ref={heroRef}
        className="fc-architectural-grid relative overflow-hidden border-b border-[#E6E4DC]"
      >
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Copy */}
            <div className="min-w-0 lg:col-span-7">
              <div
                data-hero-reveal
                className="inline-flex items-center gap-2 rounded-full border border-[#EAE0C8] bg-[#FBF7EE] px-3.5 py-1 text-xs font-medium text-[#7F622C]"
              >
                <HiOutlineSparkles className="h-3.5 w-3.5 text-[#C4A362]" />
                Interactive FinTech Showcase · Fictional Demo Dataset
              </div>

              <h1
                data-hero-reveal
                className="hero-display mt-5 font-display font-bold text-[#0B172A]"
              >
                Institutional financial credibility for{' '}
                <span className="text-[#20B99A]">ambitious founders.</span>
              </h1>

              <p
                data-hero-reveal
                className="mt-5 max-w-2xl text-base leading-relaxed text-[#5E6C80] sm:text-lg"
              >
                Finance Cred unifies live treasury cash-flow tracking, a dynamic 300–900
                Cred Score engine, and curated investor-readiness workflows inside one
                calm, precision-crafted financial workspace.
              </p>

              {/* Primary Role Launch Buttons */}
              <div
                data-hero-reveal
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
              >
                <button
                  type="button"
                  onClick={() => launchWorkspace('entrepreneur')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B172A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#162947]"
                >
                  Launch Entrepreneur Dashboard
                  <LuArrowRight className="h-4 w-4 text-[#20B99A]" />
                </button>
                <button
                  type="button"
                  onClick={() => launchWorkspace('investor')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#D8D5CA] bg-white px-5 py-3 text-sm font-semibold text-[#0B172A] transition-colors hover:border-[#20B99A] hover:bg-[#ECF9F6]/40"
                >
                  Explore Investor Desk
                  <FiArrowUpRight className="h-4 w-4 text-[#5E6C80]" />
                </button>
                <button
                  type="button"
                  onClick={() => launchWorkspace('admin')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-3 text-sm font-medium text-[#5E6C80] transition-colors hover:text-[#0B172A]"
                >
                  <LuShieldCheck className="h-4 w-4 text-[#C4A362]" />
                  Admin Overview
                </button>
              </div>

              <div
                data-hero-reveal
                className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E6E4DC] pt-6 text-xs text-[#5E6C80]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#20B99A]" />
                  Real-time Cred Score recalculation
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#20B99A]" />
                  Cross-role founder & investor workflows
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-3.5 w-3.5 text-[#20B99A]" />
                  LocalStorage persistence + 1-click reset
                </span>
              </div>
            </div>

            {/* Right Live Interactive Preview Card */}
            <div data-hero-reveal className="min-w-0 lg:col-span-5">
              <div className="fc-card relative overflow-hidden p-6 sm:p-7">
                <div className="flex items-center justify-between border-b border-[#F0EEE6] pb-4">
                  <div className="flex items-center gap-3">
                    <AvatarBadge initials={featuredEnt.avatarInitials} tone="emerald" />
                    <div>
                      <p className="font-display text-sm font-semibold text-[#0B172A]">
                        {featuredEnt.companyName}
                      </p>
                      <p className="text-xs text-[#5E6C80]">
                        {featuredEnt.name} · {featuredEnt.industry} ({featuredEnt.stage})
                      </p>
                    </div>
                  </div>
                  <DemoBadge compact />
                </div>

                <div className="my-5 flex flex-col items-center justify-center sm:flex-row sm:justify-between sm:gap-6">
                  <CredScoreGauge
                    score={featuredScore.totalScore}
                    tier={featuredScore.tier}
                    size={168}
                    strokeWidth={10}
                  />

                  <div className="mt-5 w-full space-y-3 sm:mt-0 sm:flex-1">
                    <div className="rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#8794A6]">
                        Avg Monthly Inflow
                      </p>
                      <p className="mt-0.5 font-mono text-lg font-semibold text-[#0B172A]">
                        {formatCurrency(featuredScore.monthlyIncome)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#8794A6]">
                        Operating Runway
                      </p>
                      <div className="mt-0.5 flex items-baseline justify-between">
                        <span className="font-mono text-lg font-semibold text-[#0B172A]">
                          {featuredScore.runwayMonths} months
                        </span>
                        <span className="text-xs font-medium text-[#117864]">
                          +{featuredScore.savingsMarginPct}% margin
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[#BCEBE0] bg-[#ECF9F6]/70 px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-[#0F6554]">
                    <LuHandshake className="h-4 w-4 text-[#20B99A]" />
                    Matched with 4 institutional Seed investors
                  </span>
                  <button
                    type="button"
                    onClick={() => launchWorkspace('entrepreneur')}
                    className="font-semibold text-[#0B172A] underline decoration-[#20B99A] underline-offset-4 hover:text-[#20B99A]"
                  >
                    Inspect
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section ref={metricsRef} className="border-b border-[#E6E4DC] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-[#ECEAE2] sm:grid-cols-4 sm:divide-y-0">
          {[
            {
              label: 'Modeled Capital Sought',
              value: Number((totalFundingSought / 1_000_000).toFixed(1)),
              prefix: '$',
              suffix: 'M',
              decimals: 1,
            },
            { label: 'Featured Startup Ventures', value: state.startups.length, suffix: ' active' },
            { label: 'Fictional Investors', value: state.investors.length, suffix: ' partners' },
            { label: 'Entrepreneur Profiles', value: state.entrepreneurs.length, suffix: ' founders' },
          ].map((stat) => (
            <div
              key={stat.label}
              data-metric-reveal
              className="px-5 py-7 sm:px-8 sm:py-8"
            >
              <p className="font-mono text-2xl font-semibold tracking-tight text-[#0B172A] sm:text-3xl">
                <AnimatedCounter
                  value={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  decimals={stat.decimals || 0}
                  scrollTrigger
                />
              </p>
              <p className="mt-1 text-xs font-medium text-[#5E6C80]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform Capabilities */}
      <section id="platform" ref={featuresRef} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#20B99A]">
            Platform Architecture
          </p>
          <h2 className="section-display mt-2 font-display font-bold text-[#0B172A]">
            Built with the clarity of modern private banking.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5E6C80] sm:text-base">
            Every workflow connects financial discipline directly to investor credibility—without
            cluttered templates or noisy metrics.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                data-feature-card
                className="fc-card fc-card-interactive flex flex-col p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#BCEBE0] bg-[#ECF9F6] text-[#16977D]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-[11px] font-medium text-[#8794A6]">{item.tag}</span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-[#0B172A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E6C80]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Startups Preview */}
      <section id="startups" ref={startupsRef} className="border-y border-[#E6E4DC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C4A362]">
                Curated Demo Ventures
              </p>
              <h2 className="section-display mt-2 font-display font-bold text-[#0B172A]">
                Startups spanning 7 core sectors.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setRole('investor');
                navigate('/app/startups');
              }}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#0B172A] transition-colors hover:text-[#20B99A] sm:self-auto"
            >
              Browse all {state.startups.length} demo startups
              <LuArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {state.startups.slice(0, 3).map((startup) => {
              const founderScore = getEntrepreneurCredScore(startup.entrepreneurId);
              const pct = Math.min(
                100,
                Math.round((startup.fundingRaised / Math.max(1, startup.fundingRequirement)) * 100)
              );
              return (
                <div
                  key={startup.id}
                  data-startup-card
                  className="fc-card fc-card-interactive flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#E6E4DC] bg-[#FAFAF7] px-2.5 py-1 text-xs font-medium text-[#334155]">
                        <LuBuilding2 className="h-3.5 w-3.5 text-[#20B99A]" />
                        {startup.industry}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#117864]">
                        Cred {founderScore.totalScore}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-[#0B172A]">
                      {startup.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5E6C80]">
                      {startup.tagline}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-[#F0EEE6] pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#5E6C80]">{startup.stage} Round</span>
                      <span className="font-mono font-semibold text-[#0B172A]">
                        {formatCurrency(startup.fundingRequirement, true)} target
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                      <div
                        className="h-full rounded-full bg-[#20B99A]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#8794A6]">
                      <span>MRR {formatCurrency(startup.mrr, true)}</span>
                      <span>{pct}% committed (demo)</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cred Score Methodology */}
      <section id="cred-score" ref={methodologyRef} className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5" data-method-reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#20B99A]">
              Transparent Methodology
            </p>
            <h2 className="section-display mt-2 font-display font-bold text-[#0B172A]">
              A living financial readiness score investors can verify.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#5E6C80] sm:text-base">
              Unlike opaque credit checks, the Finance Cred index responds immediately to
              operating habits: positive net margins, disciplined budgets, completed due-diligence
              controls, and founder financial fluency.
            </p>
            <button
              type="button"
              onClick={() => {
                setRole('entrepreneur');
                navigate('/app/cred-score');
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-[#0B172A] bg-[#0B172A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#182C4C]"
            >
              Simulate Live Cred Score
              <LuTrendingUp className="h-4 w-4 text-[#20B99A]" />
            </button>
          </div>

          <div className="lg:col-span-7" data-method-reveal>
            <div className="fc-card p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#0B172A]">
                  Weighted Pillar Breakdown (Sample: FinFlow Treasury)
                </span>
                <span className="rounded-full border border-[#BCEBE0] bg-[#ECF9F6] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#117864]">
                  {featuredScore.totalScore} / 900
                </span>
              </div>
              <div className="space-y-4">
                {pillars.map((pillar) => (
                  <div key={pillar.label}>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#0B172A]">{pillar.label}</span>
                      <div className="flex items-center gap-3 font-mono text-xs">
                        <span className="text-[#8794A6]">Weight {pillar.weight}</span>
                        <span className="font-semibold text-[#0B172A]">{pillar.score}%</span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F2F0E8]">
                      <div
                        className="h-full rounded-full bg-[#20B99A]"
                        style={{ width: `${pillar.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Investor Network Preview */}
      <section id="investors" ref={investorsRef} className="border-t border-[#E6E4DC] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#20B99A]">
                Fictional Investor Directory
              </p>
              <h2 className="section-display mt-2 font-display font-bold text-[#0B172A]">
                Connect with thesis-matched capital partners.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setRole('entrepreneur');
                navigate('/app/investors');
              }}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#0B172A] transition-colors hover:text-[#20B99A] sm:self-auto"
            >
              Explore all {state.investors.length} demo investors
              <LuArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {state.investors.slice(0, 4).map((inv) => (
              <div
                key={inv.id}
                data-investor-card
                className="fc-card fc-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <AvatarBadge initials={inv.avatarInitials} tone={inv.avatarTone} />
                    <span className="rounded-full border border-[#EAE0C8] bg-[#FBF7EE] px-2 py-0.5 text-[10px] font-medium text-[#8C6D32]">
                      Demo
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-base font-semibold text-[#0B172A]">
                    {inv.name}
                  </h3>
                  <p className="text-xs text-[#5E6C80]">
                    {inv.role} · {inv.firm}
                  </p>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#5E6C80]">
                    {inv.bio}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#F0EEE6] pt-3">
                  <p className="font-mono text-xs font-semibold text-[#0B172A]">
                    {formatTicketRange(inv.minTicket, inv.maxTicket)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#8794A6]">{inv.location}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <DemoBadge />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E6E4DC] bg-[#FAFAF7] py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-2 max-w-md text-xs leading-relaxed text-[#5E6C80]">
              Finance Cred is an interactive FinTech SaaS major project showcase demonstrating
              founder financial governance, dynamic Cred Scoring, and cross-role investor workflows.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => launchWorkspace('entrepreneur')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
            >
              <HiOutlineBuildingLibrary className="h-3.5 w-3.5 text-[#20B99A]" />
              Founder Workspace
            </button>
            <button
              type="button"
              onClick={() => launchWorkspace('investor')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#0B172A] hover:bg-[#F4F3EE]"
            >
              <LuCheck className="h-3.5 w-3.5 text-[#20B99A]" />
              Investor Desk
            </button>
            <button
              type="button"
              onClick={() => launchWorkspace('admin')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#0B172A] hover:bg-[#F4F3EE]"
            >
              <LuSparkles className="h-3.5 w-3.5 text-[#C4A362]" />
              Admin View
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
