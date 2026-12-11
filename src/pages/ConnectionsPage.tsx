import React, { useMemo, useState } from 'react';
import {
  LuBookmark,
  LuCheck,
  LuHandshake,
  LuTrash2,
  LuX,
} from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { ConnectionStatus } from '../types';
import { AvatarBadge } from '../components/ui/AvatarBadge';
import { formatShortDate, formatTicketRange } from '../utils/format';

export const ConnectionsPage: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeInvestor,
    getEntrepreneurCredScore,
    updateConnectionStatus,
    deleteConnectionRequest,
    toggleBookmarkInvestor,
    toggleBookmarkStartup,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'all' | ConnectionStatus>('all');
  const [activeTab, setActiveTab] = useState<'requests' | 'bookmarks'>('requests');

  const scopedConnections = useMemo(() => {
    return state.connections.filter((c) => {
      if (state.activeRole === 'entrepreneur' && c.entrepreneurId !== activeEntrepreneur.id) {
        return false;
      }
      if (state.activeRole === 'investor' && c.investorId !== activeInvestor.id) {
        return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });
  }, [state.connections, state.activeRole, activeEntrepreneur.id, activeInvestor.id, statusFilter]);

  const savedInvestors = useMemo(
    () => state.investors.filter((i) => state.bookmarkedInvestorIds.includes(i.id)),
    [state.investors, state.bookmarkedInvestorIds]
  );

  const savedStartups = useMemo(
    () => state.startups.filter((s) => state.bookmarkedStartupIds.includes(s.id)),
    [state.startups, state.bookmarkedStartupIds]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#20B99A]">
            Cross-Role Deal Pipeline
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B172A] sm:text-3xl">
            Connections & Watchlist
          </h1>
          <p className="mt-1 text-sm text-[#5E6C80]">
            Manage incoming and outgoing introductions — switch roles in the top bar to test real-time cross-role responses.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-[#E6E4DC] bg-white p-1 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`rounded-md px-3.5 py-1.5 font-semibold transition-colors ${
              activeTab === 'requests'
                ? 'bg-[#0B172A] text-white'
                : 'text-[#5E6C80] hover:text-[#0B172A]'
            }`}
          >
            Requests ({scopedConnections.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`rounded-md px-3.5 py-1.5 font-semibold transition-colors ${
              activeTab === 'bookmarks'
                ? 'bg-[#0B172A] text-white'
                : 'text-[#5E6C80] hover:text-[#0B172A]'
            }`}
          >
            Saved ({savedInvestors.length + savedStartups.length})
          </button>
        </div>
      </div>

      {activeTab === 'requests' ? (
        <>
          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'pending', 'accepted', 'declined'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  statusFilter === st
                    ? 'border-[#0B172A] bg-[#0B172A] text-white'
                    : 'border-[#E6E4DC] bg-white text-[#5E6C80] hover:border-[#D2CFC4] hover:text-[#0B172A]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="space-y-3.5">
            {scopedConnections.length === 0 ? (
              <div className="fc-card p-10 text-center">
                <LuHandshake className="mx-auto h-8 w-8 text-[#8794A6]" />
                <p className="mt-2 font-display text-sm font-semibold text-[#0B172A]">
                  No connection requests in this view
                </p>
                <p className="mt-1 text-xs text-[#5E6C80]">
                  Visit the Investors or Startups directory to initiate a new introduction.
                </p>
              </div>
            ) : (
              scopedConnections.map((conn) => {
                const ent = state.entrepreneurs.find((e) => e.id === conn.entrepreneurId);
                const inv = state.investors.find((i) => i.id === conn.investorId);
                const startup = state.startups.find((s) => s.id === conn.startupId);
                const score = getEntrepreneurCredScore(conn.entrepreneurId);

                const canRespond =
                  conn.status === 'pending' &&
                  (state.activeRole === 'admin' ||
                    (state.activeRole === 'investor' && conn.fromRole === 'entrepreneur') ||
                    (state.activeRole === 'entrepreneur' && conn.fromRole === 'investor'));

                const canWithdraw =
                  state.activeRole === 'admin' ||
                  (state.activeRole === 'entrepreneur' && conn.fromRole === 'entrepreneur') ||
                  (state.activeRole === 'investor' && conn.fromRole === 'investor');

                return (
                  <div key={conn.id} className="fc-card p-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="flex items-start gap-3.5">
                        <AvatarBadge
                          initials={
                            state.activeRole === 'investor'
                              ? ent?.avatarInitials || 'FN'
                              : inv?.avatarInitials || 'IN'
                          }
                          tone={
                            state.activeRole === 'investor'
                              ? ent?.avatarTone || 'emerald'
                              : inv?.avatarTone || 'navy'
                          }
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-sm font-semibold text-[#0B172A] sm:text-base">
                              {startup?.name || 'Venture'}
                            </h2>
                            <span className="rounded bg-[#ECF9F6] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#117864]">
                              Cred {score.totalScore}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                conn.status === 'accepted'
                                  ? 'border-[#BCEBE0] bg-[#ECF9F6] text-[#117864]'
                                  : conn.status === 'pending'
                                    ? 'border-[#EAE0C8] bg-[#FBF7EE] text-[#8C6D32]'
                                    : 'border-[#E6E4DC] bg-[#F4F3EE] text-[#5E6C80]'
                              }`}
                            >
                              {conn.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#5E6C80]">
                            Founder: <strong className="text-[#0B172A]">{ent?.name}</strong> ↔
                            Investor: <strong className="text-[#0B172A]">{inv?.name}</strong> (
                            {inv?.firm})
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#8794A6]">
                            Initiated by {conn.fromRole === 'entrepreneur' ? 'Founder' : 'Investor'}{' '}
                            · {formatShortDate(conn.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {canRespond && (
                          <>
                            <button
                              type="button"
                              onClick={() => updateConnectionStatus(conn.id, 'accepted')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#20B99A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16977D]"
                            >
                              <LuCheck className="h-3.5 w-3.5" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => updateConnectionStatus(conn.id, 'declined')}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#5E6C80] hover:border-[#DC2626]/40 hover:text-[#DC2626]"
                            >
                              <LuX className="h-3.5 w-3.5" />
                              Decline
                            </button>
                          </>
                        )}
                        {canWithdraw && (
                          <button
                            type="button"
                            onClick={() => deleteConnectionRequest(conn.id)}
                            aria-label="Remove request"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E6E4DC] bg-white px-3 py-2 text-xs font-medium text-[#5E6C80] hover:bg-[#FEF2F2] hover:text-[#DC2626]"
                          >
                            <LuTrash2 className="h-3.5 w-3.5" />
                            Withdraw
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-3.5 rounded-lg border border-[#F0EEE6] bg-[#FAFAF7] p-3 text-xs leading-relaxed text-[#334155]">
                      “{conn.note}”
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Bookmarked Investors */}
          <div className="fc-card p-5">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Bookmarked Investors ({savedInvestors.length})
            </h2>
            <div className="mt-4 space-y-3">
              {savedInvestors.length === 0 ? (
                <p className="text-xs text-[#8794A6]">No bookmarked investors yet.</p>
              ) : (
                savedInvestors.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <AvatarBadge initials={inv.avatarInitials} tone={inv.avatarTone} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#0B172A]">{inv.name}</p>
                        <p className="truncate text-[11px] text-[#5E6C80]">
                          {inv.firm} · {formatTicketRange(inv.minTicket, inv.maxTicket)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkInvestor(inv.id)}
                      aria-label={`Unbookmark ${inv.name}`}
                      className="rounded p-1.5 text-[#C4A362] hover:bg-white"
                    >
                      <LuBookmark className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Bookmarked Startups */}
          <div className="fc-card p-5">
            <h2 className="font-display text-base font-semibold text-[#0B172A]">
              Bookmarked Ventures ({savedStartups.length})
            </h2>
            <div className="mt-4 space-y-3">
              {savedStartups.length === 0 ? (
                <p className="text-xs text-[#8794A6]">No bookmarked startups yet.</p>
              ) : (
                savedStartups.map((st) => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#ECEAE2] bg-[#FAFAF7] p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#0B172A]">{st.name}</p>
                      <p className="truncate text-[11px] text-[#5E6C80]">
                        {st.industry} · {st.stage} · {st.location}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkStartup(st.id)}
                      aria-label={`Unbookmark ${st.name}`}
                      className="rounded p-1.5 text-[#C4A362] hover:bg-white"
                    >
                      <LuBookmark className="h-4 w-4 fill-current" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
