import React, { useMemo, useRef, useState } from 'react';
import {
  LuBookmark,
  LuCheck,
  LuClock,
  LuMapPin,
  LuSearch,
  LuSend,
  LuSparkles,
  LuUserCheck,
} from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { useGsapReveal } from '../hooks/useGsapReveal';
import { BusinessStage, Industry, InvestorProfile } from '../types';
import { AvatarBadge } from '../components/ui/AvatarBadge';
import { ModalDialog } from '../components/ui/ModalDialog';
import { DemoBadge } from '../components/ui/DemoBadge';
import { calculateInvestorMatch, formatTicketRange } from '../utils/format';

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

export const InvestorsPage: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeCredScore,
    toggleBookmarkInvestor,
    sendConnectionRequest,
  } = useApp();

  const gridRef = useRef<HTMLDivElement | null>(null);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);

  const [selectedInvestor, setSelectedInvestor] = useState<InvestorProfile | null>(null);
  const [connectTarget, setConnectTarget] = useState<InvestorProfile | null>(null);
  const [pitchNote, setPitchNote] = useState('');
  const [selectedStartupId, setSelectedStartupId] = useState<string>('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const founderStartups = useMemo(
    () => state.startups.filter((s) => s.entrepreneurId === activeEntrepreneur.id),
    [state.startups, activeEntrepreneur.id]
  );

  const filteredInvestors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.investors
      .map((inv) => ({
        investor: inv,
        match: calculateInvestorMatch(inv, activeEntrepreneur, activeCredScore.totalScore),
      }))
      .filter(({ investor }) => {
        if (bookmarkedOnly && !state.bookmarkedInvestorIds.includes(investor.id)) return false;
        if (
          industryFilter !== 'all' &&
          !investor.preferredIndustries.includes(industryFilter as Industry)
        ) {
          return false;
        }
        if (
          stageFilter !== 'all' &&
          !investor.preferredStages.includes(stageFilter as BusinessStage)
        ) {
          return false;
        }
        if (
          q &&
          !investor.name.toLowerCase().includes(q) &&
          !investor.firm.toLowerCase().includes(q) &&
          !investor.location.toLowerCase().includes(q) &&
          !investor.bio.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.match - a.match);
  }, [
    state.investors,
    state.bookmarkedInvestorIds,
    activeEntrepreneur,
    activeCredScore.totalScore,
    search,
    industryFilter,
    stageFilter,
    bookmarkedOnly,
  ]);

  useGsapReveal(gridRef, {
    selector: '[data-inv-card]',
    stagger: 0.05,
    y: 18,
    scrollTrigger: false,
    deps: [industryFilter, stageFilter, bookmarkedOnly],
    disabled: state.settings.reducedMotion,
  });

  const openConnectModal = (investor: InvestorProfile) => {
    const defaultStartup = founderStartups[0] || state.startups[0];
    setConnectTarget(investor);
    setSelectedStartupId(defaultStartup?.id || '');
    setPitchNote(
      `Hi ${investor.name.split(' ')[0]} — ${activeEntrepreneur.companyName} holds a live ${activeCredScore.totalScore}/900 Finance Cred score (${activeCredScore.tier}). We are raising ${activeEntrepreneur.stage} capital and see strong alignment with ${investor.firm}'s thesis.`
    );
  };

  const handleSendConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectTarget || !pitchNote.trim()) return;
    sendConnectionRequest({
      fromRole: 'entrepreneur',
      entrepreneurId: activeEntrepreneur.id,
      investorId: connectTarget.id,
      startupId: selectedStartupId || state.startups[0]?.id || 'st-1',
      note: pitchNote.trim(),
    });
    setToastMsg(`Introduction sent to ${connectTarget.name} (${connectTarget.firm}). Switch to Investor role to review and accept it!`);
    setConnectTarget(null);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const getConnectionForInvestor = (investorId: string) =>
    state.connections.find(
      (c) =>
        c.investorId === investorId &&
        c.entrepreneurId === activeEntrepreneur.id
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
            Fictional Investor Directory
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
            Curated Capital Partners ({state.investors.length})
          </h1>
          <p className="mt-1 text-sm text-[#5E6C80]">
            Ranked by thesis alignment with{' '}
            <strong className="text-[#0B172A]">{activeEntrepreneur.companyName}</strong> ({activeEntrepreneur.industry}, {activeEntrepreneur.stage}).
          </p>
        </div>
        <DemoBadge compact />
      </div>

      {toastMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#BCEBE0] bg-[#ECF9F6] px-4 py-3 text-xs font-medium text-[#0F6554]">
          <LuCheck className="h-4 w-4 shrink-0 text-[#20B99A]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="fc-card p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <LuSearch className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8794A6]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search partner, firm, city..."
              className="fc-input pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <select
              aria-label="Filter by industry"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="fc-input"
            >
              <option value="all">All Industries</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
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
              <option value="all">All Investment Stages</option>
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setBookmarkedOnly((v) => !v)}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                bookmarkedOnly
                  ? 'border-[#EAE0C8] bg-[#FBF7EE] text-[#8C6D32]'
                  : 'border-[#DEDCD2] bg-white text-[#475569] hover:bg-[#FAFAF7]'
              }`}
            >
              <LuBookmark className={`h-3.5 w-3.5 ${bookmarkedOnly ? 'fill-current' : ''}`} />
              Saved ({state.bookmarkedInvestorIds.length})
            </button>
          </div>
        </div>
      </div>

      {/* Investor Cards Grid */}
      {filteredInvestors.length === 0 ? (
        <div className="fc-card p-10 text-center">
          <LuUserCheck className="mx-auto h-8 w-8 text-[#8794A6]" />
          <p className="mt-2 font-display text-sm font-semibold text-[#0B172A]">
            No matching demo investors found
          </p>
          <p className="mt-1 text-xs text-[#5E6C80]">
            Try clearing your industry or stage filter to view all {state.investors.length} partners.
          </p>
        </div>
      ) : (
        <div ref={gridRef} className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredInvestors.map(({ investor, match }) => {
            const bookmarked = state.bookmarkedInvestorIds.includes(investor.id);
            const existingConn = getConnectionForInvestor(investor.id);

            return (
              <div
                key={investor.id}
                data-inv-card
                className="fc-card fc-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <AvatarBadge
                        initials={investor.avatarInitials}
                        tone={investor.avatarTone}
                      />
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-semibold text-[#0B172A]">
                          {investor.name}
                        </h2>
                        <p className="truncate text-xs text-[#5E6C80]">
                          {investor.role} · {investor.firm}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-md border border-[#BCEBE0] bg-[#ECF9F6] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#117864]">
                        {match}% match
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleBookmarkInvestor(investor.id)}
                        aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark investor'}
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

                  <p className="mt-3.5 line-clamp-3 text-xs leading-relaxed text-[#475569]">
                    {investor.bio}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {investor.preferredIndustries.map((ind) => (
                      <span
                        key={ind}
                        className="rounded-md border border-[#E6E4DC] bg-[#FAFAF7] px-2 py-0.5 text-[11px] font-medium text-[#334155]"
                      >
                        {ind}
                      </span>
                    ))}
                    {investor.preferredStages.map((st) => (
                      <span
                        key={st}
                        className="rounded-md border border-[#EAE0C8] bg-[#FBF7EE] px-2 py-0.5 text-[11px] font-medium text-[#8C6D32]"
                      >
                        {st}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-[#F0EEE6] pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8794A6]">
                        Ticket Size
                      </p>
                      <p className="font-mono font-semibold text-[#0B172A]">
                        {formatTicketRange(investor.minTicket, investor.maxTicket)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="inline-flex items-center gap-1 text-[11px] text-[#5E6C80]">
                        <LuMapPin className="h-3 w-3 text-[#8794A6]" />
                        {investor.location}
                      </p>
                      <p className="text-[10px] text-[#8794A6]">{investor.fictionalTag}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedInvestor(investor)}
                      className="flex-1 rounded-lg border border-[#E6E4DC] bg-white px-3 py-2 text-xs font-semibold text-[#0B172A] transition-colors hover:bg-[#FAFAF7]"
                    >
                      View Profile
                    </button>
                    {existingConn ? (
                      <span
                        className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold capitalize ${
                          existingConn.status === 'accepted'
                            ? 'border-[#BCEBE0] bg-[#ECF9F6] text-[#117864]'
                            : existingConn.status === 'pending'
                              ? 'border-[#EAE0C8] bg-[#FBF7EE] text-[#8C6D32]'
                              : 'border-[#E6E4DC] bg-[#F4F3EE] text-[#5E6C80]'
                        }`}
                      >
                        <LuCheck className="h-3.5 w-3.5" />
                        {existingConn.status}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openConnectModal(investor)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0B172A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172B49]"
                      >
                        <LuSend className="h-3.5 w-3.5 text-[#20B99A]" />
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <DemoBadge />

      {/* Investor Detail Modal */}
      <ModalDialog
        open={Boolean(selectedInvestor)}
        onClose={() => setSelectedInvestor(null)}
        title={selectedInvestor ? selectedInvestor.name : ''}
        subtitle={
          selectedInvestor ? `${selectedInvestor.role} · ${selectedInvestor.firm}` : undefined
        }
      >
        {selectedInvestor && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ECEAE2] bg-[#FAFAF7] p-4">
              <div className="flex items-center gap-3">
                <AvatarBadge
                  initials={selectedInvestor.avatarInitials}
                  tone={selectedInvestor.avatarTone}
                  size="lg"
                />
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#5E6C80]">
                    <LuMapPin className="h-3.5 w-3.5 text-[#20B99A]" />
                    {selectedInvestor.location}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5E6C80]">
                    <LuClock className="h-3.5 w-3.5 text-[#C4A362]" />
                    {selectedInvestor.responseTime}
                  </p>
                </div>
              </div>
              <DemoBadge compact />
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#8794A6]">
                Investment Thesis & Bio
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                {selectedInvestor.bio}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[#ECEAE2] p-3">
                <p className="text-[11px] text-[#8794A6]">Ticket Range</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B172A]">
                  {formatTicketRange(selectedInvestor.minTicket, selectedInvestor.maxTicket)}
                </p>
              </div>
              <div className="rounded-lg border border-[#ECEAE2] p-3">
                <p className="text-[11px] text-[#8794A6]">Portfolio Size</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#0B172A]">
                  {selectedInvestor.portfolioCount} ventures
                </p>
              </div>
              <div className="col-span-2 rounded-lg border border-[#ECEAE2] p-3 sm:col-span-1">
                <p className="text-[11px] text-[#8794A6]">Notable Focus</p>
                <p className="mt-0.5 text-xs font-semibold text-[#0B172A]">
                  {selectedInvestor.notableFocus}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSelectedInvestor(null)}
                className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#5E6C80]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const inv = selectedInvestor;
                  setSelectedInvestor(null);
                  openConnectModal(inv);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
              >
                <LuSend className="h-3.5 w-3.5 text-[#20B99A]" />
                Send Introduction
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Send Connection Request Modal */}
      <ModalDialog
        open={Boolean(connectTarget)}
        onClose={() => setConnectTarget(null)}
        title={connectTarget ? `Connect with ${connectTarget.name}` : 'Connect'}
        subtitle={
          connectTarget
            ? `Fictional demo introduction · ${connectTarget.firm} (${connectTarget.location})`
            : undefined
        }
      >
        <form onSubmit={handleSendConnection} className="space-y-4">
          <div className="flex items-center gap-2 rounded-lg border border-[#BCEBE0] bg-[#ECF9F6]/60 px-3 py-2 text-xs text-[#0F6554]">
            <LuSparkles className="h-4 w-4 shrink-0 text-[#20B99A]" />
            Your live Cred Score ({activeCredScore.totalScore}/900 · {activeCredScore.tier}) will be attached automatically.
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">
              Select Venture Dossier
            </label>
            <select
              value={selectedStartupId}
              onChange={(e) => setSelectedStartupId(e.target.value)}
              className="fc-input"
            >
              {(founderStartups.length > 0 ? founderStartups : state.startups).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.industry} · {s.stage})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#334155]">
              Executive Introduction Note
            </label>
            <textarea
              rows={4}
              required
              autoFocus
              value={pitchNote}
              onChange={(e) => setPitchNote(e.target.value)}
              className="fc-input resize-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setConnectTarget(null)}
              className="rounded-lg border border-[#E6E4DC] bg-white px-4 py-2 text-xs font-semibold text-[#5E6C80]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#172B49]"
            >
              <LuSend className="h-3.5 w-3.5 text-[#20B99A]" />
              Send Request
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
