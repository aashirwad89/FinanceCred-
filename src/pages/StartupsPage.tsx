import React, { useMemo, useRef, useState } from 'react';
import {
  LuBookmark,
  LuBuilding2,
  LuCheck,
  LuMapPin,
  LuPencil,
  LuPlus,
  LuSearch,
  LuSend,
  LuTrash2,
} from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { BusinessStage, Industry, StartupProject } from '../types';
import { AvatarBadge } from '../components/ui/AvatarBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { DemoBadge } from '../components/ui/DemoBadge';
import { formatCurrency } from '../utils/format';

const INDUSTRIES: Industry[] = [
  'FinTech',
  'HealthTech',
  'EdTech',
  'AgriTech',
  'E-commerce',
  'SaaS',
  'CleanTech',
];

const STAGES: BusinessStage[] = ['Pre-Seed', 'Seed', 'Series A', 'Growth'];

interface StartupFormState {
  name: string;
  tagline: string;
  industry: Industry;
  stage: BusinessStage;
  location: string;
  description: string;
  fundingRequirement: string;
  fundingRaised: string;
  mrr: string;
  revenueModel: string;
  tractionMetric: string;
}

const EMPTY_FORM: StartupFormState = {
  name: '',
  tagline: '',
  industry: 'FinTech',
  stage: 'Seed',
  location: 'San Francisco, CA',
  description: '',
  fundingRequirement: '1200000',
  fundingRaised: '350000',
  mrr: '28000',
  revenueModel: 'B2B SaaS subscription + transaction fee',
  tractionMetric: '15 pilot enterprise clients · 125% NRR',
};

export const StartupsPage: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeInvestor,
    getEntrepreneurCredScore,
    addStartup,
    updateStartup,
    deleteStartup,
    toggleBookmarkStartup,
    sendConnectionRequest,
  } = useApp();

  const gridRef = useRef<HTMLDivElement | null>(null);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');

  const [detailStartup, setDetailStartup] = useState<StartupProject | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingStartup, setEditingStartup] = useState<StartupProject | null>(null);
  const [form, setForm] = useState<StartupFormState>(EMPTY_FORM);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filteredStartups = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.startups.filter((s) => {
      if (industryFilter !== 'all' && s.industry !== industryFilter) return false;
      if (stageFilter !== 'all' && s.stage !== stageFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.tagline.toLowerCase().includes(q) &&
        !s.description.toLowerCase().includes(q) &&
        !s.industry.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.startups, search, industryFilter, stageFilter]);

  useGsapReveal(gridRef, {
    selector: '[data-st-card]',
    stagger: 0.05,
    y: 18,
    scrollTrigger: false,
    deps: [industryFilter, stageFilter],
    disabled: state.settings.reducedMotion,
  });

  const openCreateModal = () => {
    setEditingStartup(null);
    setForm({
      ...EMPTY_FORM,
      location: activeEntrepreneur.location,
      industry: activeEntrepreneur.industry,
    });
    setFormOpen(true);
  };

  const openEditModal = (st: StartupProject) => {
    setEditingStartup(st);
    setForm({
      name: st.name,
      tagline: st.tagline,
      industry: st.industry,
      stage: st.stage,
      location: st.location,
      description: st.description,
      fundingRequirement: String(st.fundingRequirement),
      fundingRaised: String(st.fundingRaised),
      mrr: String(st.mrr),
      revenueModel: st.revenueModel,
      tractionMetric: st.tractionMetric,
    });
    setFormOpen(true);
  };

  const handleSaveStartup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.tagline.trim()) return;

    const payload = {
      entrepreneurId: editingStartup ? editingStartup.entrepreneurId : activeEntrepreneur.id,
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      industry: form.industry,
      stage: form.stage,
      location: form.location.trim() || 'Remote',
      description: form.description.trim() || form.tagline.trim(),
      fundingRequirement: Math.max(50_000, Number(form.fundingRequirement) || 500_000),
      fundingRaised: Math.max(0, Number(form.fundingRaised) || 0),
      mrr: Math.max(0, Number(form.mrr) || 0),
      revenueModel: form.revenueModel.trim() || 'Subscription SaaS',
      tractionMetric: form.tractionMetric.trim() || 'Early pilot traction',
      foundedYear: 2025,
      tags: [form.industry, form.stage],
    };

    if (editingStartup) {
      updateStartup(editingStartup.id, payload);
      setToastMsg(`Updated venture profile for ${payload.name}.`);
    } else {
      addStartup(payload);
      setToastMsg(`Published ${payload.name} to the startup showcase.`);
    }
    setFormOpen(false);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleInvestorRequestIntro = (st: StartupProject) => {
    sendConnectionRequest({
      fromRole: 'investor',
      entrepreneurId: st.entrepreneurId,
      investorId: activeInvestor.id,
      startupId: st.id,
      note: `Hi — ${activeInvestor.name} from ${activeInvestor.firm} reviewed ${st.name}'s Finance Cred dossier and would like to schedule a diligence call.`,
    });
    setToastMsg(`Diligence intro sent to ${st.name}'s founder!`);
    setDetailStartup(null);
    setTimeout(() => setToastMsg(null), 4500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C4A362]">
            Venture Deal Showcase
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
            Startup Projects ({state.startups.length})
          </h1>
          <p className="mt-1 text-sm text-[#5E6C80]">
            Explore fictional ventures across FinTech, HealthTech, EdTech, AgriTech, E-commerce, SaaS & CleanTech.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B172A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#172B49]"
        >
          <LuPlus className="h-4 w-4 text-[#20B99A]" />
          Add Startup Project
        </button>
      </div>

      {toastMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#BCEBE0] bg-[#ECF9F6] px-4 py-3 text-xs font-medium text-[#0F6554]">
          <LuCheck className="h-4 w-4 shrink-0 text-[#20B99A]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Filters */}
      <div className="fc-card p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8794A6]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search startups, models, sectors..."
              className="fc-input pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Filter by sector"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="fc-input"
            >
              <option value="all">All 7 Sectors</option>
              {INDUSTRIES.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Filter by stage"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="fc-input"
            >
              <option value="all">All Stages</option>
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Startups Grid */}
      <div ref={gridRef} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredStartups.map((st) => {
          const founder = state.entrepreneurs.find((e) => e.id === st.entrepreneurId);
          const score = getEntrepreneurCredScore(st.entrepreneurId);
          const bookmarked = state.bookmarkedStartupIds.includes(st.id);
          const pct = Math.min(
            100,
            Math.round((st.fundingRaised / Math.max(1, st.fundingRequirement)) * 100)
          );
          const isOwner =
            state.activeRole === 'admin' ||
            (state.activeRole === 'entrepreneur' && st.entrepreneurId === activeEntrepreneur.id);

          return (
            <div
              key={st.id}
              data-st-card
              className="fc-card fc-card-interactive flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#E6E4DC] bg-[#FAFAF7] px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                      <LuBuilding2 className="h-3 w-3 text-[#20B99A]" />
                      {st.industry}
                    </span>
                    <span className="rounded-md border border-[#EAE0C8] bg-[#FBF7EE] px-2 py-0.5 text-[11px] font-medium text-[#8C6D32]">
                      {st.stage}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="rounded-md bg-[#ECF9F6] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#117864]">
                      Cred {score.totalScore}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkStartup(st.id)}
                      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark startup'}
                      className={`rounded-md p-1.5 transition-colors ${
                        bookmarked
                          ? 'bg-[#FBF7EE] text-[#C4A362]'
                          : 'text-[#8794A6] hover:bg-[#FAFAF7] hover:text-[#0B172A]'
                      }`}
                    >
                      <LuBookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <h2 className="mt-3.5 font-display text-lg font-semibold text-[#0B172A]">
                  {st.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#5E6C80]">{st.tagline}</p>

                <div className="mt-4 flex items-center gap-2.5 text-xs text-[#475569]">
                  <AvatarBadge
                    initials={founder?.avatarInitials || 'FN'}
                    tone={founder?.avatarTone || 'navy'}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[#0B172A]">
                      {founder?.name || 'Founder'}
                    </p>
                    <p className="inline-flex items-center gap-1 text-[11px] text-[#8794A6]">
                      <LuMapPin className="h-3 w-3" />
                      {st.location}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-[#F0EEE6] pt-4">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-[#5E6C80]">
                    MRR <strong className="font-mono text-[#0B172A]">{formatCurrency(st.mrr, true)}</strong>
                  </span>
                  <span className="font-mono font-semibold text-[#0B172A]">
                    {formatCurrency(st.fundingRequirement, true)} target
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                  <div
                    className="h-full rounded-full bg-[#20B99A]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-1.5 truncate text-[11px] text-[#8794A6]">{st.tractionMetric}</p>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailStartup(st)}
                    className="flex-1 rounded-lg bg-[#0B172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172B49]"
                  >
                    Inspect Dossier
                  </button>
                  {isOwner && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(st)}
                        aria-label={`Edit ${st.name}`}
                        className="rounded-lg border border-[#E6E4DC] bg-white p-2 text-[#5E6C80] hover:bg-[#FAFAF7] hover:text-[#0B172A]"
                      >
                        <LuPencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStartup(st.id)}
                        aria-label={`Delete ${st.name}`}
                        className="rounded-lg border border-[#E6E4DC] bg-white p-2 text-[#5E6C80] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                      >
                        <LuTrash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <DemoBadge />

      {/* Startup Detail Dossier Modal */}
      <ModalDialog
        open={Boolean(detailStartup)}
        onClose={() => setDetailStartup(null)}
        title={detailStartup ? detailStartup.name : ''}
        subtitle={
          detailStartup
            ? `${detailStartup.industry} · ${detailStartup.stage} · ${detailStartup.location}`
            : undefined
        }
        size="lg"
      >
        {detailStartup && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3">
                <p className="text-[11px] text-[#8794A6]">Target Round</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0B172A]">
                  {formatCurrency(detailStartup.fundingRequirement, true)}
                </p>
              </div>
              <div className="rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3">
                <p className="text-[11px] text-[#8794A6]">Committed</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#117864]">
                  {formatCurrency(detailStartup.fundingRaised, true)}
                </p>
              </div>
              <div className="rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3">
                <p className="text-[11px] text-[#8794A6]">Current MRR</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0B172A]">
                  {formatCurrency(detailStartup.mrr, true)}
                </p>
              </div>
              <div className="rounded-lg border border-[#BCEBE0] bg-[#ECF9F6] p-3">
                <p className="text-[11px] text-[#117864]">Cred Score</p>
                <p className="mt-0.5 font-mono text-base font-semibold text-[#0B172A]">
                  {getEntrepreneurCredScore(detailStartup.entrepreneurId).totalScore} / 900
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8794A6]">
                Business Summary
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                {detailStartup.description}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#ECEAE2] p-4">
                <p className="text-xs font-semibold text-[#0B172A]">Revenue Model</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E6C80]">
                  {detailStartup.revenueModel}
                </p>
              </div>
              <div className="rounded-xl border border-[#ECEAE2] p-4">
                <p className="text-xs font-semibold text-[#0B172A]">Key Traction</p>
                <p className="mt-1 text-xs leading-relaxed text-[#5E6C80]">
                  {detailStartup.tractionMetric}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE2] pt-4">
              <DemoBadge compact />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDetailStartup(null)}
                  className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#5E6C80]"
                >
                  Close
                </button>
                {state.activeRole === 'investor' && (
                  <button
                    type="button"
                    onClick={() => handleInvestorRequestIntro(detailStartup)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
                  >
                    <LuSend className="h-3.5 w-3.5 text-[#20B99A]" />
                    Request Founder Intro
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Add / Edit Startup Modal */}
      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingStartup ? `Edit ${editingStartup.name}` : 'Publish Startup Venture'}
        subtitle="Venture details update immediately across founder and investor views."
        size="lg"
      >
        <form onSubmit={handleSaveStartup} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Venture Name</label>
              <input
                type="text"
                required
                autoFocus
                placeholder="e.g. Aurelia Pay"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="fc-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Location</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="fc-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Tagline</label>
            <input
              type="text"
              required
              placeholder="One-line executive positioning statement"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="fc-input"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Industry</label>
              <select
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value as Industry })}
                className="fc-input"
              >
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Stage</label>
              <select
                value={form.stage}
                onChange={(e) => setForm({ ...form, stage: e.target.value as BusinessStage })}
                className="fc-input"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Funding Target ($)</label>
              <input
                type="number"
                min={50000}
                value={form.fundingRequirement}
                onChange={(e) => setForm({ ...form, fundingRequirement: e.target.value })}
                className="fc-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Raised So Far ($)</label>
              <input
                type="number"
                min={0}
                value={form.fundingRaised}
                onChange={(e) => setForm({ ...form, fundingRaised: e.target.value })}
                className="fc-input font-mono"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#334155]">Monthly MRR ($)</label>
              <input
                type="number"
                min={0}
                value={form.mrr}
                onChange={(e) => setForm({ ...form, mrr: e.target.value })}
                className="fc-input font-mono"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Revenue Model</label>
            <input
              type="text"
              value={form.revenueModel}
              onChange={(e) => setForm({ ...form, revenueModel: e.target.value })}
              className="fc-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">Business Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="fc-input resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#5E6C80]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
            >
              {editingStartup ? 'Save Venture' : 'Publish Startup'}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
