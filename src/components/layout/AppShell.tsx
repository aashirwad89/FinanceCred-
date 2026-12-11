import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LuBell,
  LuBriefcase,
  LuBuilding2,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuGauge,
  LuHandshake,
  LuLayoutDashboard,
  LuMenu,
  LuSettings,
  LuShieldCheck,
  LuSparkles,
  LuUserCheck,
  LuWallet,
  LuX,
} from 'react-icons/lu';
import { FiArrowUpRight } from 'react-icons/fi';
import { HiOutlineCheckBadge } from 'react-icons/hi2';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { BrandLogo } from './BrandLogo';
import { AvatarBadge } from '../ui/AvatarBadge';
import { DemoBadge } from '../ui/DemoBadge';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

const ROLE_OPTIONS: { id: UserRole; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'entrepreneur', label: 'Entrepreneur', shortLabel: 'Founder', icon: LuBriefcase },
  { id: 'investor', label: 'Investor', shortLabel: 'Investor', icon: LuUserCheck },
  { id: 'admin', label: 'Admin', shortLabel: 'Admin', icon: LuShieldCheck },
];

export const AppShell: React.FC = () => {
  const {
    state,
    activeEntrepreneur,
    activeInvestor,
    activeCredScore,
    setRole,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement | null>(null);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Escape handler for mobile drawer & notifications
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Click outside notifications dropdown
  useEffect(() => {
    if (!notifOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [notifOpen]);

  const relevantNotifications = useMemo(() => {
    return state.notifications.filter((n) => {
      if (n.recipientRole === 'all') return true;
      if (state.activeRole === 'admin') return true;
      if (n.recipientRole !== state.activeRole) return false;
      if (!n.recipientId) return true;
      return state.activeRole === 'entrepreneur'
        ? n.recipientId === activeEntrepreneur.id
        : n.recipientId === activeInvestor.id;
    });
  }, [state.notifications, state.activeRole, activeEntrepreneur.id, activeInvestor.id]);

  const unreadCount = relevantNotifications.filter((n) => !n.read).length;

  const pendingConnectionsCount = useMemo(() => {
    return state.connections.filter((c) => {
      if (c.status !== 'pending') return false;
      if (state.activeRole === 'admin') return true;
      if (state.activeRole === 'entrepreneur') return c.entrepreneurId === activeEntrepreneur.id;
      return c.investorId === activeInvestor.id;
    }).length;
  }, [state.connections, state.activeRole, activeEntrepreneur.id, activeInvestor.id]);

  const navItems: NavItem[] = [
    { to: '/app/dashboard', label: 'Dashboard', icon: LuLayoutDashboard },
    { to: '/app/financials', label: 'Financials', icon: LuWallet },
    { to: '/app/cred-score', label: 'Cred Score', icon: LuGauge },
    { to: '/app/investors', label: 'Investors', icon: LuUserCheck },
    { to: '/app/startups', label: 'Startups', icon: LuBuilding2 },
    {
      to: '/app/connections',
      label: 'Connections',
      icon: LuHandshake,
      badge: pendingConnectionsCount > 0 ? pendingConnectionsCount : undefined,
    },
    { to: '/app/settings', label: 'Settings', icon: LuSettings },
  ];

  const activePersonaName =
    state.activeRole === 'entrepreneur'
      ? activeEntrepreneur.name
      : state.activeRole === 'investor'
        ? activeInvestor.name
        : 'Platform Evaluator';

  const activePersonaSub =
    state.activeRole === 'entrepreneur'
      ? activeEntrepreneur.companyName
      : state.activeRole === 'investor'
        ? activeInvestor.firm
        : 'Admin Oversight';

  const activePersonaInitials =
    state.activeRole === 'entrepreneur'
      ? activeEntrepreneur.avatarInitials
      : state.activeRole === 'investor'
        ? activeInvestor.avatarInitials
        : 'AD';

  const activePersonaTone =
    state.activeRole === 'entrepreneur'
      ? activeEntrepreneur.avatarTone
      : state.activeRole === 'investor'
        ? activeInvestor.avatarTone
        : 'champagne';

  const renderSidebarLinks = (collapsed: boolean) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main workspace navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#ECF9F6] text-[#0B172A] shadow-[inset_0_0_0_1px_#BCEBE0]'
                  : 'text-[#5E6C80] hover:bg-[#F4F3EE] hover:text-[#0B172A]'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                    isActive ? 'text-[#20B99A]' : 'text-[#738094] group-hover:text-[#0B172A]'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && item.badge !== undefined && (
                  <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B172A] px-1.5 font-mono text-[11px] font-medium text-white">
                    {item.badge}
                  </span>
                )}
                {collapsed && item.badge !== undefined && (
                  <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-[#20B99A]" />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh bg-[#FAFAF7] text-[#0B172A]">
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 76 : 256 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-[#E6E4DC] bg-white lg:flex"
      >
        <div
          className={`flex h-16 items-center border-b border-[#ECEAE2] px-4 ${
            sidebarCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#20B99A] rounded-lg"
          >
            <BrandLogo collapsed={sidebarCollapsed} size="sm" />
          </button>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-transparent text-[#8794A6] transition-colors hover:border-[#E6E4DC] hover:bg-[#FAFAF7] hover:text-[#0B172A]"
            >
              <LuChevronLeft className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-[#F2F0E8] py-2">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#8794A6] transition-colors hover:bg-[#F4F3EE] hover:text-[#0B172A]"
            >
              <LuChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderSidebarLinks(sidebarCollapsed)}

        {/* Live Cred Score Mini Pill in Sidebar */}
        {!sidebarCollapsed && state.activeRole === 'entrepreneur' && (
          <div className="mx-3 mb-3 rounded-xl border border-[#ECEAE2] bg-[#FAFAF7] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#5E6C80]">Live Cred Score</span>
              <span className="font-mono font-semibold text-[#117864]">
                {activeCredScore.totalScore}/900
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E6E4DC]">
              <motion.div
                className="h-full rounded-full bg-[#20B99A]"
                initial={false}
                animate={{
                  width: `${Math.max(8, ((activeCredScore.totalScore - 300) / 600) * 100)}%`,
                }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#5E6C80]">
              <HiOutlineCheckBadge className="h-3.5 w-3.5 text-[#20B99A]" />
              {activeCredScore.tier}
            </p>
          </div>
        )}

        {/* Active Persona Footer */}
        <div className="border-t border-[#ECEAE2] p-3">
          <button
            type="button"
            onClick={() => navigate('/app/settings')}
            className={`flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-[#F4F3EE] ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
          >
            <AvatarBadge
              initials={activePersonaInitials}
              tone={activePersonaTone}
              size="sm"
            />
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#0B172A]">
                  {activePersonaName}
                </p>
                <p className="truncate text-[11px] text-[#5E6C80]">{activePersonaSub}</p>
              </div>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0B172A]/40 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-svh w-[min(82dvw,300px)] flex-col border-r border-[#E6E4DC] bg-white shadow-2xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-[#ECEAE2] px-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate('/');
                  }}
                >
                  <BrandLogo size="sm" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6E4DC] text-[#5E6C80] hover:bg-[#FAFAF7] hover:text-[#0B172A]"
                >
                  <LuX className="h-4 w-4" />
                </button>
              </div>

              {/* Mobile Role Switcher inside Drawer */}
              <div className="border-b border-[#ECEAE2] bg-[#FAFAF7] p-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8794A6]">
                  Active Perspective
                </p>
                <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#E6E4DC] bg-white p-1">
                  {ROLE_OPTIONS.map((r) => {
                    const active = state.activeRole === r.id;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRole(r.id)}
                        className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'bg-[#0B172A] text-white'
                            : 'text-[#5E6C80] hover:bg-[#F4F3EE]'
                        }`}
                      >
                        {r.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">{renderSidebarLinks(false)}</div>

              <div className="border-t border-[#ECEAE2] bg-[#FAFAF7] p-3.5">
                <div className="flex items-center gap-2.5">
                  <AvatarBadge
                    initials={activePersonaInitials}
                    tone={activePersonaTone}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#0B172A]">
                      {activePersonaName}
                    </p>
                    <p className="truncate text-[11px] text-[#5E6C80]">{activePersonaSub}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E6E4DC] bg-[#FAFAF7]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E6E4DC] bg-white text-[#0B172A] transition-colors hover:bg-[#F4F3EE] lg:hidden"
            >
              <LuMenu className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <DemoBadge compact />
              <span className="text-xs text-[#8794A6]">·</span>
              <span className="truncate text-xs font-medium text-[#5E6C80]">
                {activePersonaName} <span className="text-[#8794A6]">({activePersonaSub})</span>
              </span>
            </div>

            <div className="flex items-center sm:hidden">
              <BrandLogo size="sm" />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Instant Desktop Role Switcher */}
            <div
              className="hidden items-center rounded-lg border border-[#E6E4DC] bg-white p-0.5 md:flex"
              role="group"
              aria-label="Switch demo role"
            >
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = state.activeRole === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRole(opt.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#0B172A] text-white shadow-xs'
                        : 'text-[#5E6C80] hover:text-[#0B172A]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6E4DC] bg-white text-[#334155] transition-colors hover:border-[#D5D2C8] hover:text-[#0B172A]"
              >
                <LuBell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#20B99A] px-1 font-mono text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute right-0 mt-2 w-[min(92dvw,360px)] overflow-hidden rounded-xl border border-[#E6E4DC] bg-white shadow-[var(--shadow-elevated)]"
                  >
                    <div className="flex items-center justify-between border-b border-[#ECEAE2] bg-[#FAFAF7] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold text-[#0B172A]">
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <span className="rounded-full bg-[#ECF9F6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#117864]">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#20B99A] hover:text-[#16977D]"
                        >
                          <LuCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 divide-y divide-[#F2F0E8] overflow-y-auto">
                      {relevantNotifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-[#8794A6]">
                          You are all caught up.
                        </div>
                      ) : (
                        relevantNotifications.map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={() => markNotificationRead(notif.id)}
                            className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-[#FAFAF7] ${
                              notif.read ? 'opacity-75' : 'bg-[#ECF9F6]/30'
                            }`}
                          >
                            <span
                              className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                                notif.read ? 'bg-[#D5D2C8]' : 'bg-[#20B99A]'
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-[#0B172A]">
                                {notif.title}
                              </p>
                              <p className="mt-0.5 text-xs leading-relaxed text-[#5E6C80]">
                                {notif.message}
                              </p>
                              <p className="mt-1 text-[11px] text-[#8794A6]">
                                {notif.timestamp}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    <div className="border-t border-[#ECEAE2] bg-[#FAFAF7] px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/app/connections');
                        }}
                        className="inline-flex w-full items-center justify-center gap-1 text-xs font-medium text-[#0B172A] hover:text-[#20B99A]"
                      >
                        Open Connections & Activity
                        <FiArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="hidden items-center gap-1.5 rounded-lg border border-[#E6E4DC] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#D5D2C8] hover:text-[#0B172A] sm:inline-flex"
            >
              <LuSparkles className="h-3.5 w-3.5 text-[#C4A362]" />
              Showcase
            </button>
          </div>
        </header>

        {/* Page Outlet with Smooth Framer Motion Transitions */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${location.pathname}-${state.activeRole}-${state.activeEntrepreneurId}-${state.activeInvestorId}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
