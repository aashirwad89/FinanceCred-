export type UserRole = 'entrepreneur' | 'investor' | 'admin';

export type Industry =
  | 'FinTech'
  | 'HealthTech'
  | 'EdTech'
  | 'AgriTech'
  | 'E-commerce'
  | 'SaaS'
  | 'CleanTech';

export type BusinessStage =
  | 'Pre-Seed'
  | 'Seed'
  | 'Series A'
  | 'Growth';

export type ReadinessStatus =
  | 'Institutional Ready'
  | 'Investor Ready'
  | 'Growth Building'
  | 'Foundation Stage';

export interface EntrepreneurProfile {
  id: string;
  name: string;
  title: string;
  companyName: string;
  email: string;
  location: string;
  industry: Industry;
  stage: BusinessStage;
  baseCredScore: number; // baseline historical credit anchor
  fundingRequirement: number;
  fundingRaised: number;
  monthlyBurn: number;
  cashBalance: number;
  readinessStatus: ReadinessStatus;
  bio: string;
  foundedYear: number;
  teamSize: number;
  avatarInitials: string;
  avatarTone: 'emerald' | 'navy' | 'champagne' | 'slate' | 'teal';
  highlights: string[];
}

export interface InvestorProfile {
  id: string;
  name: string;
  role: string;
  firm: string;
  location: string;
  minTicket: number;
  maxTicket: number;
  preferredIndustries: Industry[];
  preferredStages: BusinessStage[];
  bio: string;
  portfolioCount: number;
  notableFocus: string;
  responseTime: string;
  avatarInitials: string;
  avatarTone: 'emerald' | 'navy' | 'champagne' | 'slate' | 'teal';
  fictionalTag: string;
}

export interface StartupProject {
  id: string;
  entrepreneurId: string;
  name: string;
  tagline: string;
  industry: Industry;
  stage: BusinessStage;
  location: string;
  description: string;
  fundingRequirement: number;
  fundingRaised: number;
  mrr: number;
  revenueModel: string;
  tractionMetric: string;
  foundedYear: number;
  credScoreOverride?: number;
  tags: string[];
}

export type TransactionType = 'income' | 'expense';

export type TransactionCategory =
  | 'SaaS Subscriptions'
  | 'Enterprise Contracts'
  | 'Advisory & Services'
  | 'Grant & Credits'
  | 'Payroll & Talent'
  | 'Cloud & Infrastructure'
  | 'Growth & Marketing'
  | 'Legal & Compliance'
  | 'Operations & Office';

export interface Transaction {
  id: string;
  entrepreneurId: string;
  date: string; // YYYY-MM-DD
  description: string;
  counterparty: string;
  category: TransactionCategory;
  type: TransactionType;
  amount: number;
  status: 'cleared' | 'pending';
}

export interface BudgetCategory {
  id: string;
  entrepreneurId: string;
  category: TransactionCategory;
  monthlyLimit: number;
  allocatedColor: string;
}

export interface ReadinessTask {
  id: string;
  entrepreneurId: string;
  title: string;
  category: 'Financial Controls' | 'Due Diligence' | 'Compliance' | 'Unit Economics';
  impactPoints: number;
  dueDate: string;
  completed: boolean;
  priority: 'high' | 'medium' | 'low';
}

export interface LearningModule {
  id: string;
  title: string;
  category: 'Capital Raising' | 'Financial Modeling' | 'Governance' | 'Cash Management';
  durationMinutes: number;
  summary: string;
  credBoost: number;
  completedBy: string[]; // entrepreneurIds
  keyTakeaways: string[];
}

export type ConnectionStatus = 'pending' | 'accepted' | 'declined';

export interface ConnectionRequest {
  id: string;
  fromRole: 'entrepreneur' | 'investor';
  entrepreneurId: string;
  investorId: string;
  startupId: string;
  status: ConnectionStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityItem {
  id: string;
  actorName: string;
  action: string;
  target: string;
  timestamp: string;
  type: 'financial' | 'cred' | 'connection' | 'startup' | 'learning';
}

export interface NotificationItem {
  id: string;
  recipientRole: UserRole | 'all';
  recipientId?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'connection' | 'cred' | 'financial' | 'system';
}

export interface CredScoreBreakdown {
  totalScore: number; // 300 - 900
  tier: ReadinessStatus;
  cashFlowScore: number; // 0 - 100
  budgetDisciplineScore: number; // 0 - 100
  readinessTasksScore: number; // 0 - 100
  literacyScore: number; // 0 - 100
  ventureProfileScore: number; // 0 - 100
  monthlyIncome: number;
  monthlyExpense: number;
  netCashFlow: number;
  runwayMonths: number;
  savingsMarginPct: number;
}

export interface AppSettings {
  emailDigests: boolean;
  connectionAlerts: boolean;
  scoreThresholdAlerts: boolean;
  reducedMotion: boolean;
}

export interface AppState {
  version: number;
  activeRole: UserRole;
  activeEntrepreneurId: string;
  activeInvestorId: string;
  entrepreneurs: EntrepreneurProfile[];
  investors: InvestorProfile[];
  startups: StartupProject[];
  transactions: Transaction[];
  budgets: BudgetCategory[];
  tasks: ReadinessTask[];
  learningModules: LearningModule[];
  connections: ConnectionRequest[];
  bookmarkedInvestorIds: string[];
  bookmarkedStartupIds: string[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  settings: AppSettings;
}
