export interface OnboardingCard {
  key: string;
  title: string;
  description: string;
  href: string;
  minutes: number;
  required: boolean;
  locked: boolean;
}

export interface ReadinessRecommendation {
  id: string;
  pilier: string;
  description: string;
  impact: number;
  action: string;
  href: string;
  urgency: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
}

export interface ReadinessData {
  status: "NO_DATA" | "COMPUTED";
  score: number | null;
  level: string | null;
  breakdown: Record<string, number>;
  recommendations: ReadinessRecommendation[];
}

export interface AlertItem {
  id: string;
  type: string;
  priority: "urgent" | "high" | "warning" | "info";
  title: string;
  description: string;
  link: string;
  timestamp: string;
}

export interface DeadlineItem {
  id: string;
  type: string;
  title: string;
  date: string;
  daysUntil: number;
  severity: string;
  link: string;
}

export interface TrendSeries {
  current: number;
  previous: number;
  delta: number;
}

export interface TrendBlockData {
  critical: TrendSeries;
  major: TrendSeries;
  minor: TrendSeries;
  observation: TrendSeries;
  resolutionRate: { current: number; previous: number; target: number };
}

export interface DashboardStatsData {
  certificates: { total: number; active: number; expiringSoon: number };
  documents: { total: number };
  audits: { total: number; completed: number };
  ncrs: { total: number; open: number };
  suppliers: { total: number; qualified: number };
  documentCoverage: {
    coverageRatio: number;
    byRequirement: Array<{ label: string; count: number; required: boolean; status: string }>;
  };
  certificateHealth: { nextExpiry: string | null };
  ncrTrend90d: TrendBlockData;
}

export interface DashboardViewData {
  onboarding: { cards: OnboardingCard[]; completed: number; total: number };
  auditBanner: { show: boolean; href: string };
  readiness: ReadinessData;
  deadlines: { items: DeadlineItem[]; total: number; horizonDays: number };
  alerts: AlertItem[];
  stats: DashboardStatsData;
  indicators: {
    timeline: Array<{
      month: string;
      certificates: number;
      documents: number;
      ncrs: number;
      ncrsResolved: number;
    }>;
  };
  gates: {
    canCreateAudit: boolean;
    canCreateNcr: boolean;
    heRequired: boolean;
    heTooltip: string;
  };
}
