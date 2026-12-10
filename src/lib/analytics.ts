import type { ReportRecord } from "@/db/schema";
import {
  CATEGORY_NAMES,
  MUNICIPAL_DEPARTMENTS,
  NEIGHBORHOOD_MAP,
  PESHAWAR_NEIGHBORHOODS,
  PRIORITY_LEVELS,
  REPORT_STATUSES,
} from "./constants";
import type {
  DashboardResponse,
  IntelligenceResponse,
  NeighborhoodRiskRow,
  SourceFilter,
} from "./types";
import { serializeReport } from "./utils";

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function dayLabel(date: Date): string {
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function filterBySource(
  rows: ReportRecord[],
  source: SourceFilter
): ReportRecord[] {
  if (source === "real") return rows.filter((r) => !r.isSimulated);
  if (source === "simulated") return rows.filter((r) => r.isSimulated);
  return rows;
}

function computeNeighborhoodLeaderboard(
  rows: ReportRecord[],
  now: Date
): NeighborhoodRiskRow[] {
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  const nowMs = now.getTime();

  const grouped = new Map<string, ReportRecord[]>();
  for (const r of rows) {
    const arr = grouped.get(r.neighborhood) ?? [];
    arr.push(r);
    grouped.set(r.neighborhood, arr);
  }

  const maxTotal = Math.max(
    1,
    ...Array.from(grouped.values()).map((a) => a.length)
  );

  const list: NeighborhoodRiskRow[] = [];

  for (const meta of PESHAWAR_NEIGHBORHOODS) {
    const items = grouped.get(meta.name) ?? [];
    const total = items.length;
    const resolved = items.filter((r) => r.status === "RESOLVED").length;
    const open = total - resolved;
    const critical = items.filter((r) => r.priorityLevel === "CRITICAL").length;
    const openCritical = items.filter(
      (r) => r.priorityLevel === "CRITICAL" && r.status !== "RESOLVED"
    ).length;
    const high = items.filter((r) => r.priorityLevel === "HIGH").length;
    const resolutionRate =
      total > 0 ? Math.round((resolved / total) * 100) : 100;
    const avgPriority =
      total > 0
        ? Math.round(
            items.reduce((acc, r) => acc + r.priorityScore, 0) / total
          )
        : 0;

    // Top category
    const catCounts = new Map<string, number>();
    for (const r of items) {
      catCounts.set(r.category, (catCounts.get(r.category) ?? 0) + 1);
    }
    let topCategory = "None";
    let topCatCount = 0;
    for (const [cat, cnt] of catCounts.entries()) {
      if (cnt > topCatCount) {
        topCatCount = cnt;
        topCategory = cat;
      }
    }

    const last7Days = items.filter(
      (r) => nowMs - r.createdAt.getTime() <= sevenDaysMs
    ).length;
    const prior7Days = items.filter((r) => {
      const age = nowMs - r.createdAt.getTime();
      return age > sevenDaysMs && age <= fourteenDaysMs;
    }).length;
    const trendDelta = last7Days - prior7Days;

    // Composite explainable risk score (0–100)
    let riskScore = 0;
    if (total > 0) {
      const volumeComponent = (total / maxTotal) * 28;
      const openLoadComponent = (open / Math.max(1, total)) * 22;
      const priorityComponent = (avgPriority / 100) * 28;
      const criticalComponent = Math.min(22, openCritical * 8 + critical * 2);
      riskScore = Math.min(
        100,
        Math.round(
          volumeComponent +
            openLoadComponent +
            priorityComponent +
            criticalComponent
        )
      );
    }

    let riskTier: NeighborhoodRiskRow["riskTier"] = "LOW";
    if (riskScore >= 72) riskTier = "CRITICAL";
    else if (riskScore >= 52) riskTier = "HIGH";
    else if (riskScore >= 30) riskTier = "MODERATE";

    const isHotspot =
      (openCritical >= 1 && last7Days >= 2) ||
      (last7Days >= 3 && trendDelta >= 2) ||
      (open >= 3 && riskScore >= 62);

    list.push({
      rank: 0,
      neighborhood: meta.name,
      zone: meta.zone,
      footfall: meta.defaultFootfall,
      total,
      open,
      resolved,
      critical,
      high,
      resolutionRate,
      avgPriority,
      riskScore,
      riskTier,
      topCategory,
      last7Days,
      prior7Days,
      trendDelta,
      isHotspot,
    });
  }

  list.sort((a, b) => {
    if (b.riskScore !== a.riskScore) return b.riskScore - a.riskScore;
    if (b.open !== a.open) return b.open - a.open;
    return b.total - a.total;
  });

  return list.map((row, idx) => ({ ...row, rank: idx + 1 }));
}

export function buildDashboardData(
  allRows: ReportRecord[],
  source: SourceFilter = "all",
  days = 14
): DashboardResponse {
  const now = new Date();
  const simulatedCount = allRows.filter((r) => r.isSimulated).length;
  const realCount = allRows.length - simulatedCount;

  const rows = filterBySource(allRows, source);
  const totalReports = rows.length;
  const criticalReports = rows.filter(
    (r) => r.priorityLevel === "CRITICAL"
  ).length;
  const openCriticalCount = rows.filter(
    (r) => r.priorityLevel === "CRITICAL" && r.status !== "RESOLVED"
  ).length;
  const highPriorityCount = rows.filter(
    (r) => r.priorityLevel === "HIGH"
  ).length;
  const resolvedRows = rows.filter((r) => r.status === "RESOLVED");
  const resolvedReports = resolvedRows.length;
  const pendingReports = totalReports - resolvedReports;
  const resolutionRate =
    totalReports > 0
      ? Math.round((resolvedReports / totalReports) * 1000) / 10
      : 0;

  // Average resolution time in hours from resolved rows with resolvedAt
  const durations = resolvedRows
    .filter((r) => r.resolvedAt !== null)
    .map(
      (r) =>
        Math.max(
          0.25,
          ((r.resolvedAt as Date).getTime() - r.createdAt.getTime()) /
            (1000 * 60 * 60)
        )
    );
  const avgResolutionHours =
    durations.length > 0
      ? Math.round(
          (durations.reduce((a, b) => a + b, 0) / durations.length) * 10
        ) / 10
      : null;

  const categoryBreakdown = CATEGORY_NAMES.map((category) => {
    const subset = rows.filter((r) => r.category === category);
    const resolved = subset.filter((r) => r.status === "RESOLVED").length;
    return {
      category,
      total: subset.length,
      open: subset.length - resolved,
      critical: subset.filter((r) => r.priorityLevel === "CRITICAL").length,
      resolved,
    };
  }).sort((a, b) => b.total - a.total);

  const statusBreakdown = REPORT_STATUSES.map((status) => {
    const count = rows.filter((r) => r.status === status).length;
    return {
      status,
      count,
      percentage:
        totalReports > 0 ? Math.round((count / totalReports) * 100) : 0,
    };
  });

  const priorityBreakdown = PRIORITY_LEVELS.map((priority) => ({
    priority,
    count: rows.filter((r) => r.priorityLevel === priority).length,
  }));

  const leaderboard = computeNeighborhoodLeaderboard(rows, now);
  const activeHotspots = leaderboard.filter((r) => r.isHotspot).length;

  const topNeighborhoods = [...leaderboard]
    .filter((n) => n.total > 0)
    .sort((a, b) => b.total - a.total || b.critical - a.critical)
    .slice(0, 8)
    .map((n) => ({
      neighborhood: n.neighborhood,
      zone: n.zone,
      total: n.total,
      open: n.open,
      critical: n.critical,
      resolved: n.resolved,
      avgPriority: n.avgPriority,
    }));

  // Daily trend series
  const safeDays = Math.min(30, Math.max(7, days));
  const buckets = new Map<
    string,
    { date: string; label: string; reported: number; resolved: number; critical: number }
  >();
  for (let i = safeDays - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    buckets.set(key, {
      date: key,
      label: dayLabel(d),
      reported: 0,
      resolved: 0,
      critical: 0,
    });
  }

  for (const r of rows) {
    const cKey = dayKey(r.createdAt);
    const cBucket = buckets.get(cKey);
    if (cBucket) {
      cBucket.reported += 1;
      if (r.priorityLevel === "CRITICAL") cBucket.critical += 1;
    }
    if (r.resolvedAt) {
      const rKey = dayKey(r.resolvedAt);
      const rBucket = buckets.get(rKey);
      if (rBucket) rBucket.resolved += 1;
    }
  }

  const sortedByDate = [...rows].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
  const recentReports = sortedByDate.slice(0, 8).map(serializeReport);

  const criticalAlerts = rows
    .filter((r) => r.status !== "RESOLVED" && r.priorityLevel === "CRITICAL")
    .sort(
      (a, b) =>
        b.priorityScore - a.priorityScore ||
        b.createdAt.getTime() - a.createdAt.getTime()
    )
    .slice(0, 6)
    .map(serializeReport);

  return {
    kpis: {
      totalReports,
      criticalReports,
      pendingReports,
      resolvedReports,
      resolutionRate,
      avgResolutionHours,
      simulatedCount,
      realCount,
      openCriticalCount,
      highPriorityCount,
      activeHotspots,
    },
    categoryBreakdown,
    statusBreakdown,
    priorityBreakdown,
    topNeighborhoods,
    trendSeries: Array.from(buckets.values()),
    recentReports,
    criticalAlerts,
    source,
  };
}

export function buildIntelligenceData(
  allRows: ReportRecord[],
  source: SourceFilter = "all"
): IntelligenceResponse {
  const now = new Date();
  const simulatedCount = allRows.filter((r) => r.isSimulated).length;
  const realCount = allRows.length - simulatedCount;

  const rows = filterBySource(allRows, source);
  const leaderboard = computeNeighborhoodLeaderboard(rows, now);
  const allHotspots = leaderboard.filter((r) => r.isHotspot);
  const hotspots = allHotspots.slice(0, 6);

  // Build Neighborhood x Category heatmap matrix (no fabricated geographic coords)
  let maxCellCount = 0;
  const heatmapRows = leaderboard.map((row) => {
    const areaReports = rows.filter((r) => r.neighborhood === row.neighborhood);
    const cells: Record<string, number> = {};
    for (const cat of CATEGORY_NAMES) {
      const count = areaReports.filter((r) => r.category === cat).length;
      cells[cat] = count;
      if (count > maxCellCount) maxCellCount = count;
    }
    return {
      neighborhood: row.neighborhood,
      zone: NEIGHBORHOOD_MAP.get(row.neighborhood)?.zone ?? row.zone,
      total: areaReports.length,
      cells,
    };
  });

  const totalReports = rows.length;
  const categoryDistribution = CATEGORY_NAMES.map((category) => {
    const subset = rows.filter((r) => r.category === category);
    const count = subset.length;
    const avgScore =
      count > 0
        ? Math.round(subset.reduce((s, r) => s + r.priorityScore, 0) / count)
        : 0;
    return {
      category,
      count,
      share: totalReports > 0 ? Math.round((count / totalReports) * 100) : 0,
      avgScore,
      openCount: subset.filter((r) => r.status !== "RESOLVED").length,
      criticalCount: subset.filter((r) => r.priorityLevel === "CRITICAL").length,
    };
  }).sort((a, b) => b.count - a.count);

  const deptNames = [...MUNICIPAL_DEPARTMENTS, "Unassigned"];
  const departmentWorkload = deptNames
    .map((department) => {
      const subset =
        department === "Unassigned"
          ? rows.filter((r) => !r.department)
          : rows.filter((r) => r.department === department);
      const total = subset.length;
      const resolved = subset.filter((r) => r.status === "RESOLVED").length;
      const pending = total - resolved;
      const criticalOpen = subset.filter(
        (r) => r.status !== "RESOLVED" && r.priorityLevel === "CRITICAL"
      ).length;
      return {
        department,
        total,
        pending,
        resolved,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
        criticalOpen,
      };
    })
    .filter((d) => d.total > 0)
    .sort((a, b) => b.total - a.total);

  // 21-day historical reporting trend
  const buckets = new Map<
    string,
    {
      date: string;
      label: string;
      total: number;
      critical: number;
      high: number;
      resolved: number;
    }
  >();
  for (let i = 20; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = dayKey(d);
    buckets.set(key, {
      date: key,
      label: dayLabel(d),
      total: 0,
      critical: 0,
      high: 0,
      resolved: 0,
    });
  }
  for (const r of rows) {
    const b = buckets.get(dayKey(r.createdAt));
    if (b) {
      b.total += 1;
      if (r.priorityLevel === "CRITICAL") b.critical += 1;
      else if (r.priorityLevel === "HIGH") b.high += 1;
    }
    if (r.resolvedAt) {
      const rb = buckets.get(dayKey(r.resolvedAt));
      if (rb) rb.resolved += 1;
    }
  }

  const recentFeed = [...rows]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 12)
    .map(serializeReport);

  const affectedAreas = leaderboard.filter((l) => l.total > 0).length;

  return {
    leaderboard,
    hotspots,
    heatmapCategories: CATEGORY_NAMES,
    heatmapRows,
    maxCellCount: Math.max(1, maxCellCount),
    categoryDistribution,
    departmentWorkload,
    weeklyTrend: Array.from(buckets.values()),
    recentFeed,
    summary: {
      totalReports,
      monitoredAreas: PESHAWAR_NEIGHBORHOODS.length,
      affectedAreas,
      activeHotspots: allHotspots.length,
      highestRiskArea:
        leaderboard[0] && leaderboard[0].total > 0
          ? leaderboard[0].neighborhood
          : null,
      mostFrequentCategory:
        categoryDistribution[0] && categoryDistribution[0].count > 0
          ? categoryDistribution[0].category
          : null,
      simulatedCount,
      realCount,
    },
    source,
  };
}
