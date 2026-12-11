import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  AppState,
  BudgetCategory,
  ConnectionStatus,
  CredScoreBreakdown,
  EntrepreneurProfile,
  InvestorProfile,
  ReadinessTask,
  StartupProject,
  Transaction,
  UserRole,
} from '../types';
import { createInitialDemoState, DEMO_DATA_VERSION } from '../data/demoData';
import { calculateCredScore } from '../utils/format';

const STORAGE_KEY = 'finance_cred_platform_state_v2';

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed && parsed.version === DEMO_DATA_VERSION && Array.isArray(parsed.entrepreneurs)) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to initial seed
  }
  const seeded = createInitialDemoState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore storage quota errors
  }
  return seeded;
}

interface AppContextValue {
  state: AppState;
  activeEntrepreneur: EntrepreneurProfile;
  activeInvestor: InvestorProfile;
  activeCredScore: CredScoreBreakdown;
  getEntrepreneurCredScore: (entrepreneurId: string) => CredScoreBreakdown;

  // Role & Persona switching
  setRole: (role: UserRole) => void;
  setActiveEntrepreneur: (id: string) => void;
  setActiveInvestor: (id: string) => void;

  // Transactions CRUD
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Omit<Transaction, 'id'>>) => void;
  deleteTransaction: (id: string) => void;

  // Budgets
  updateBudgetLimit: (budgetId: string, monthlyLimit: number) => void;

  // Readiness Tasks
  toggleTaskCompletion: (taskId: string) => void;
  addTask: (task: Omit<ReadinessTask, 'id'>) => void;
  deleteTask: (taskId: string) => void;

  // Learning Modules
  toggleModuleCompletion: (moduleId: string, entrepreneurId?: string) => void;

  // Startups CRUD
  addStartup: (startup: Omit<StartupProject, 'id'>) => void;
  updateStartup: (id: string, updates: Partial<Omit<StartupProject, 'id'>>) => void;
  deleteStartup: (id: string) => void;

  // Bookmarks
  toggleBookmarkInvestor: (investorId: string) => void;
  toggleBookmarkStartup: (startupId: string) => void;

  // Connections
  sendConnectionRequest: (payload: {
    fromRole: 'entrepreneur' | 'investor';
    entrepreneurId: string;
    investorId: string;
    startupId: string;
    note: string;
  }) => void;
  updateConnectionStatus: (connectionId: string, status: ConnectionStatus) => void;
  deleteConnectionRequest: (connectionId: string) => void;

  // Profile & Notifications & Settings
  updateActiveEntrepreneurProfile: (updates: Partial<EntrepreneurProfile>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const activeEntrepreneur = useMemo(
    () =>
      state.entrepreneurs.find((e) => e.id === state.activeEntrepreneurId) ||
      state.entrepreneurs[0],
    [state.entrepreneurs, state.activeEntrepreneurId]
  );

  const activeInvestor = useMemo(
    () =>
      state.investors.find((i) => i.id === state.activeInvestorId) ||
      state.investors[0],
    [state.investors, state.activeInvestorId]
  );

  const getEntrepreneurCredScore = useMemo(() => {
    return (entrepreneurId: string): CredScoreBreakdown => {
      const ent =
        state.entrepreneurs.find((e) => e.id === entrepreneurId) ||
        state.entrepreneurs[0];
      return calculateCredScore(
        ent,
        state.transactions,
        state.budgets,
        state.tasks,
        state.learningModules,
        state.startups
      );
    };
  }, [
    state.entrepreneurs,
    state.transactions,
    state.budgets,
    state.tasks,
    state.learningModules,
    state.startups,
  ]);

  const activeCredScore = useMemo(
    () => getEntrepreneurCredScore(activeEntrepreneur.id),
    [getEntrepreneurCredScore, activeEntrepreneur.id]
  );

  const setRole = (role: UserRole) =>
    setState((prev) => ({ ...prev, activeRole: role }));

  const setActiveEntrepreneur = (id: string) =>
    setState((prev) => ({ ...prev, activeEntrepreneurId: id }));

  const setActiveInvestor = (id: string) =>
    setState((prev) => ({ ...prev, activeInvestorId: id }));

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const id = `tx-${Date.now()}`;
    setState((prev) => {
      const actor =
        prev.entrepreneurs.find((e) => e.id === tx.entrepreneurId)?.name || 'Founder';
      const sign = tx.type === 'income' ? '+' : '-';
      return {
        ...prev,
        transactions: [{ ...tx, id }, ...prev.transactions],
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: actor,
            action: `recorded ${tx.type} transaction`,
            target: `${sign}$${tx.amount.toLocaleString()} · ${tx.counterparty}`,
            timestamp: 'Just now',
            type: 'financial',
          },
          ...prev.activities.slice(0, 19),
        ],
      };
    });
  };

  const updateTransaction = (id: string, updates: Partial<Omit<Transaction, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    }));
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  };

  const updateBudgetLimit = (budgetId: string, monthlyLimit: number) => {
    setState((prev) => ({
      ...prev,
      budgets: prev.budgets.map((b: BudgetCategory) =>
        b.id === budgetId ? { ...b, monthlyLimit: Math.max(500, monthlyLimit) } : b
      ),
    }));
  };

  const toggleTaskCompletion = (taskId: string) => {
    setState((prev) => {
      const targetTask = prev.tasks.find((t) => t.id === taskId);
      if (!targetTask) return prev;
      const nextCompleted = !targetTask.completed;
      const actor =
        prev.entrepreneurs.find((e) => e.id === targetTask.entrepreneurId)?.name || 'Founder';

      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, completed: nextCompleted } : t
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: actor,
            action: nextCompleted ? 'completed readiness milestone' : 'reopened readiness milestone',
            target: targetTask.title,
            timestamp: 'Just now',
            type: 'cred',
          },
          ...prev.activities.slice(0, 19),
        ],
      };
    });
  };

  const addTask = (task: Omit<ReadinessTask, 'id'>) => {
    setState((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `tsk-${Date.now()}` }, ...prev.tasks],
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const toggleModuleCompletion = (moduleId: string, entrepreneurId?: string) => {
    const targetEntId = entrepreneurId || state.activeEntrepreneurId;
    setState((prev) => {
      const mod = prev.learningModules.find((m) => m.id === moduleId);
      if (!mod) return prev;
      const alreadyDone = mod.completedBy.includes(targetEntId);
      const actor =
        prev.entrepreneurs.find((e) => e.id === targetEntId)?.name || 'Founder';

      return {
        ...prev,
        learningModules: prev.learningModules.map((m) =>
          m.id === moduleId
            ? {
                ...m,
                completedBy: alreadyDone
                  ? m.completedBy.filter((id) => id !== targetEntId)
                  : [...m.completedBy, targetEntId],
              }
            : m
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: actor,
            action: alreadyDone ? 'reset academy module' : 'completed academy module',
            target: mod.title,
            timestamp: 'Just now',
            type: 'learning',
          },
          ...prev.activities.slice(0, 19),
        ],
      };
    });
  };

  const addStartup = (startup: Omit<StartupProject, 'id'>) => {
    const id = `st-${Date.now()}`;
    setState((prev) => {
      const actor =
        prev.entrepreneurs.find((e) => e.id === startup.entrepreneurId)?.name || 'Founder';
      return {
        ...prev,
        startups: [{ ...startup, id }, ...prev.startups],
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: actor,
            action: 'published new startup venture',
            target: `${startup.name} (${startup.industry})`,
            timestamp: 'Just now',
            type: 'startup',
          },
          ...prev.activities.slice(0, 19),
        ],
      };
    });
  };

  const updateStartup = (id: string, updates: Partial<Omit<StartupProject, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      startups: prev.startups.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const deleteStartup = (id: string) => {
    setState((prev) => ({
      ...prev,
      startups: prev.startups.filter((s) => s.id !== id),
      bookmarkedStartupIds: prev.bookmarkedStartupIds.filter((sid) => sid !== id),
    }));
  };

  const toggleBookmarkInvestor = (investorId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedInvestorIds.includes(investorId);
      return {
        ...prev,
        bookmarkedInvestorIds: exists
          ? prev.bookmarkedInvestorIds.filter((id) => id !== investorId)
          : [...prev.bookmarkedInvestorIds, investorId],
      };
    });
  };

  const toggleBookmarkStartup = (startupId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedStartupIds.includes(startupId);
      return {
        ...prev,
        bookmarkedStartupIds: exists
          ? prev.bookmarkedStartupIds.filter((id) => id !== startupId)
          : [...prev.bookmarkedStartupIds, startupId],
      };
    });
  };

  const sendConnectionRequest: AppContextValue['sendConnectionRequest'] = (payload) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const ent = prev.entrepreneurs.find((e) => e.id === payload.entrepreneurId);
      const inv = prev.investors.find((i) => i.id === payload.investorId);
      const startup = prev.startups.find((s) => s.id === payload.startupId);
      const actorName = payload.fromRole === 'entrepreneur' ? ent?.name || 'Founder' : inv?.name || 'Investor';
      const targetName =
        payload.fromRole === 'entrepreneur'
          ? `${inv?.name || 'Investor'} (${inv?.firm || ''})`
          : `${startup?.name || 'Startup'} (${ent?.name || ''})`;

      return {
        ...prev,
        connections: [
          {
            id: `conn-${Date.now()}`,
            ...payload,
            status: 'pending',
            createdAt: now,
            updatedAt: now,
          },
          ...prev.connections,
        ],
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName,
            action: 'sent introduction request to',
            target: targetName,
            timestamp: 'Just now',
            type: 'connection',
          },
          ...prev.activities.slice(0, 19),
        ],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            recipientRole: payload.fromRole === 'entrepreneur' ? 'investor' : 'entrepreneur',
            recipientId:
              payload.fromRole === 'entrepreneur'
                ? payload.investorId
                : payload.entrepreneurId,
            title: `New Introduction Request · ${startup?.name || 'Venture'}`,
            message: `${actorName} sent a connection request: "${payload.note.slice(0, 95)}${payload.note.length > 95 ? '…' : ''}"`,
            timestamp: 'Just now',
            read: false,
            type: 'connection',
          },
          ...prev.notifications,
        ],
      };
    });
  };

  const updateConnectionStatus = (connectionId: string, status: ConnectionStatus) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.connections.find((c) => c.id === connectionId);
      if (!target) return prev;
      const ent = prev.entrepreneurs.find((e) => e.id === target.entrepreneurId);
      const inv = prev.investors.find((i) => i.id === target.investorId);
      const startup = prev.startups.find((s) => s.id === target.startupId);

      const responderRole: 'entrepreneur' | 'investor' =
        target.fromRole === 'entrepreneur' ? 'investor' : 'entrepreneur';
      const responderName =
        responderRole === 'investor' ? inv?.name || 'Investor' : ent?.name || 'Founder';

      return {
        ...prev,
        connections: prev.connections.map((c) =>
          c.id === connectionId ? { ...c, status, updatedAt: now } : c
        ),
        activities: [
          {
            id: `act-${Date.now()}`,
            actorName: responderName,
            action: `${status} connection request for`,
            target: `${startup?.name || 'Venture'}`,
            timestamp: 'Just now',
            type: 'connection',
          },
          ...prev.activities.slice(0, 19),
        ],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            recipientRole: target.fromRole,
            recipientId:
              target.fromRole === 'entrepreneur'
                ? target.entrepreneurId
                : target.investorId,
            title: `Request ${status === 'accepted' ? 'Accepted' : 'Declined'} · ${responderName}`,
            message: `${responderName} ${status} your connection request regarding ${startup?.name || 'your venture'}.`,
            timestamp: 'Just now',
            read: false,
            type: 'connection',
          },
          ...prev.notifications,
        ],
      };
    });
  };

  const deleteConnectionRequest = (connectionId: string) => {
    setState((prev) => ({
      ...prev,
      connections: prev.connections.filter((c) => c.id !== connectionId),
    }));
  };

  const updateActiveEntrepreneurProfile = (updates: Partial<EntrepreneurProfile>) => {
    setState((prev) => ({
      ...prev,
      entrepreneurs: prev.entrepreneurs.map((e) =>
        e.id === prev.activeEntrepreneurId ? { ...e, ...updates } : e
      ),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const updateSettings = (updates: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetDemoData = () => {
    const fresh = createInitialDemoState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
  };

  const value: AppContextValue = {
    state,
    activeEntrepreneur,
    activeInvestor,
    activeCredScore,
    getEntrepreneurCredScore,
    setRole,
    setActiveEntrepreneur,
    setActiveInvestor,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    updateBudgetLimit,
    toggleTaskCompletion,
    addTask,
    deleteTask,
    toggleModuleCompletion,
    addStartup,
    updateStartup,
    deleteStartup,
    toggleBookmarkInvestor,
    toggleBookmarkStartup,
    sendConnectionRequest,
    updateConnectionStatus,
    deleteConnectionRequest,
    updateActiveEntrepreneurProfile,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
