export type ReportCategory =
  | "Open Manholes"
  | "Damaged Roads"
  | "Garbage Problems"
  | "Water Leakage"
  | "Broken Streetlights"
  | "Drainage Problems"
  | "Other Infrastructure";

export type SeverityLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type PriorityLevel = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type FootfallLevel = "HIGH" | "MEDIUM" | "LOW";

export type ReportStatus =
  | "NEW"
  | "UNDER REVIEW"
  | "ASSIGNED"
  | "IN PROGRESS"
  | "RESOLVED";

export type SourceFilter = "all" | "real" | "simulated";

export interface PriorityFactor {
  key: string;
  label: string;
  points: number;
  maxPoints: number;
  detail: string;
}

export interface PriorityBreakdown {
  totalScore: number;
  level: PriorityLevel;
  categoryPoints: number;
  safetyRiskPoints: number;
  severityPoints: number;
  footfallPoints: number;
  clusterPoints: number;
  agingPoints: number;
  similarCount: number;
  hoursOpen: number;
  hazardKeywords: string[];
  factors: PriorityFactor[];
  isManualOverride?: boolean;
  overrideNote?: string;
}

export interface DuplicateMatch {
  reportId: number;
  trackingId: string;
  title: string;
  category: string;
  neighborhood: string;
  landmark: string | null;
  status: string;
  priorityLevel: string;
  priorityScore: number;
  isSimulated: boolean;
  createdAt: string;
  similarityPercent: number;
  textSimilarityPercent: number;
  sameNeighborhood: boolean;
  sameCategory: boolean;
  matchedKeywords: string[];
  suggestedAction: string;
  confidenceLabel: "HIGH MATCH" | "MODERATE MATCH" | "AREA OVERLAP";
}

export interface ReportDTO {
  id: number;
  trackingId: string;
  title: string;
  category: string;
  description: string;
  neighborhood: string;
  landmark: string | null;
  footfallLevel: string;
  severity: string;
  priorityScore: number;
  priorityLevel: string;
  priorityOverride: boolean;
  priorityReason: string;
  priorityBreakdown: PriorityBreakdown;
  status: string;
  department: string | null;
  reporterName: string;
  reporterContact: string | null;
  imageUrl: string | null;
  resolutionNotes: string | null;
  linkedDuplicateOf: string | null;
  similarCount: number;
  isSimulated: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
}

export interface CaseHistoryDTO {
  id: number;
  reportId: number;
  action: string;
  actor: string;
  previousValue: string | null;
  newValue: string | null;
  note: string | null;
  createdAt: string;
}

export interface DashboardResponse {
  kpis: {
    totalReports: number;
    criticalReports: number;
    pendingReports: number;
    resolvedReports: number;
    resolutionRate: number;
    avgResolutionHours: number | null;
    simulatedCount: number;
    realCount: number;
    openCriticalCount: number;
    highPriorityCount: number;
    activeHotspots: number;
  };
  categoryBreakdown: Array<{
    category: string;
    total: number;
    open: number;
    critical: number;
    resolved: number;
  }>;
  statusBreakdown: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  priorityBreakdown: Array<{
    priority: PriorityLevel;
    count: number;
  }>;
  topNeighborhoods: Array<{
    neighborhood: string;
    zone: string;
    total: number;
    open: number;
    critical: number;
    resolved: number;
    avgPriority: number;
  }>;
  trendSeries: Array<{
    date: string;
    label: string;
    reported: number;
    resolved: number;
    critical: number;
  }>;
  recentReports: ReportDTO[];
  criticalAlerts: ReportDTO[];
  source: SourceFilter;
}

export interface NeighborhoodRiskRow {
  rank: number;
  neighborhood: string;
  zone: string;
  footfall: FootfallLevel;
  total: number;
  open: number;
  resolved: number;
  critical: number;
  high: number;
  resolutionRate: number;
  avgPriority: number;
  riskScore: number;
  riskTier: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  topCategory: string;
  last7Days: number;
  prior7Days: number;
  trendDelta: number;
  isHotspot: boolean;
}

export interface IntelligenceResponse {
  leaderboard: NeighborhoodRiskRow[];
  hotspots: NeighborhoodRiskRow[];
  heatmapCategories: string[];
  heatmapRows: Array<{
    neighborhood: string;
    zone: string;
    total: number;
    cells: Record<string, number>;
  }>;
  maxCellCount: number;
  categoryDistribution: Array<{
    category: string;
    count: number;
    share: number;
    avgScore: number;
    openCount: number;
    criticalCount: number;
  }>;
  departmentWorkload: Array<{
    department: string;
    total: number;
    pending: number;
    resolved: number;
    resolutionRate: number;
    criticalOpen: number;
  }>;
  weeklyTrend: Array<{
    date: string;
    label: string;
    total: number;
    critical: number;
    high: number;
    resolved: number;
  }>;
  recentFeed: ReportDTO[];
  summary: {
    totalReports: number;
    monitoredAreas: number;
    affectedAreas: number;
    activeHotspots: number;
    highestRiskArea: string | null;
    mostFrequentCategory: string | null;
    simulatedCount: number;
    realCount: number;
  };
  source: SourceFilter;
}
