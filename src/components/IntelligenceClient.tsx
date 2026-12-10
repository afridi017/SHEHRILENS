"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Building2,
  Flame,
  Info,
  MapPin,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_MAP } from "@/lib/constants";
import type { IntelligenceResponse, SourceFilter } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";
import {
  CategoryIcon,
  PriorityBadge,
  SourceBadge,
  StatusBadge,
} from "./Badges";
import { SourceSwitcher } from "./SourceSwitcher";

function getHeatmapCellStyle(count: number, maxCount: number): string {
  if (count === 0) return "bg-slate-900/45 text-slate-600 border-slate-800/60";
  const ratio = count / Math.max(1, maxCount);
  if (count >= 3 || ratio >= 0.85) {
    return "bg-red-500/35 text-red-100 border-red-400/55 font-bold";
  }
  if (count === 2 || ratio >= 0.5) {
    return "bg-orange-500/28 text-orange-100 border-orange-400/45 font-semibold";
  }
  return "bg-teal-500/20 text-teal-100 border-teal-400/35 font-medium";
}

function getRiskTierBadge(tier: string): string {
  switch (tier) {
    case "CRITICAL":
      return "bg-red-500/15 text-red-300 border-red-500/35";
    case "HIGH":
      return "bg-orange-500/15 text-orange-300 border-orange-500/35";
    case "MODERATE":
      return "bg-sky-500/15 text-sky-300 border-sky-500/35";
    default:
      return "bg-slate-700/25 text-slate-400 border-slate-700/50";
  }
}

export function IntelligenceClient({
  initialData,
}: {
  initialData: IntelligenceResponse;
}) {
  const [data, setData] = useState<IntelligenceResponse>(initialData);
  const [source, setSource] = useState<SourceFilter>(initialData.source);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const refresh = useCallback(async (nextSource: SourceFilter) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/intelligence?source=${encodeURIComponent(nextSource)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const json: IntelligenceResponse = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  function handleSourceChange(next: SourceFilter) {
    setSource(next);
    void refresh(next);
  }

  return (
    <div className={cn("space-y-6 transition-opacity", loading && "opacity-75")}>
      {/* Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            Neighborhood Analytics &amp; Risk Matrix
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Peshawar Civic Intelligence
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Composite area-wise risk rankings, emerging 7-day hotspots, and
            category intensity heatmap computed directly from live database
            records.
          </p>
        </div>
        <SourceSwitcher
          value={source}
          onChange={handleSourceChange}
          realCount={data.summary.realCount}
          simulatedCount={data.summary.simulatedCount}
        />
      </div>

      {/* Summary Tiles */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="surface-card rounded-2xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Highest-Risk Area
          </p>
          <p className="mt-1.5 truncate text-lg font-bold text-red-300">
            {data.summary.highestRiskArea ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {data.leaderboard[0]?.total
              ? `Risk Score ${data.leaderboard[0].riskScore}/100`
              : "No active reports"}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Emerging Hotspots
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-orange-300 tabular-nums">
            {data.summary.activeHotspots}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Elevated 7-day surge or critical load
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Top Issue Type
          </p>
          <p className="mt-1.5 truncate text-lg font-bold text-teal-300">
            {data.summary.mostFrequentCategory ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {data.categoryDistribution[0]?.count
              ? `${data.categoryDistribution[0].count} reports (${data.categoryDistribution[0].share}%)`
              : "No active reports"}
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Neighborhood Coverage
          </p>
          <p className="mt-1.5 font-mono text-2xl font-bold text-white tabular-nums">
            {data.summary.affectedAreas}{" "}
            <span className="text-sm font-normal text-slate-500">
              / {data.summary.monitoredAreas}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Active zones with recorded issues
          </p>
        </div>
      </div>

      {/* Emerging Hotspots Strip */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-400" />
            <h2 className="text-sm font-semibold text-white">
              Emerging Hotspots (7-Day Velocity vs. Prior Week)
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">
            Flagged by rising weekly volume or unresolved critical clusters
          </span>
        </div>

        {data.hotspots.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 py-8 text-center text-xs text-slate-400">
            No emerging hotspots detected in the selected record scope.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.hotspots.map((spot) => (
              <Link
                key={spot.neighborhood}
                href={`/cases?neighborhood=${encodeURIComponent(spot.neighborhood)}`}
                className="group rounded-xl border border-orange-500/25 bg-gradient-to-br from-orange-950/20 to-[#0B1222] p-4 transition hover:border-orange-400/50"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      {spot.zone} · {spot.footfall} footfall
                    </span>
                    <h3 className="mt-0.5 text-sm font-semibold text-white group-hover:text-teal-200 flex items-center gap-1">
                      {spot.neighborhood}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    </h3>
                  </div>
                  <span
                    className={cn(
                      "rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums",
                      getRiskTierBadge(spot.riskTier)
                    )}
                  >
                    {spot.riskScore}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-300">
                    Top:{" "}
                    <span className="font-medium text-white">
                      {spot.topCategory}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-mono text-[11px] font-semibold tabular-nums",
                      spot.trendDelta > 0
                        ? "text-red-400"
                        : spot.trendDelta < 0
                          ? "text-emerald-400"
                          : "text-slate-400"
                    )}
                  >
                    {spot.trendDelta > 0 ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : spot.trendDelta < 0 ? (
                      <TrendingDown className="h-3 w-3" />
                    ) : null}
                    {spot.trendDelta > 0
                      ? `+${spot.trendDelta}`
                      : spot.trendDelta}{" "}
                    (7d)
                  </span>
                </div>

                <div className="mt-2 flex items-center gap-3 font-mono text-[11px] text-slate-400 tabular-nums">
                  <span>{spot.last7Days} in last 7d</span>
                  <span>·</span>
                  <span className="text-orange-300">{spot.open} open</span>
                  <span>·</span>
                  <span className="text-red-400">{spot.critical} critical</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Neighborhood x Category Heatmap Matrix */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Neighborhood × Issue Category Intensity Heatmap
            </h2>
            <p className="mt-0.5 text-xs text-slate-400 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-teal-400 shrink-0" />
              Click any populated cell to inspect matching cases. Uses exact
              report counts (no fabricated GPS coordinates).
            </p>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-slate-800 bg-slate-900/60" />
              0
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-teal-400/40 bg-teal-500/20" />
              1
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-orange-400/50 bg-orange-500/30" />
              2
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-red-400/60 bg-red-500/35" />
              3+
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-separate border-spacing-1 text-left text-xs">
            <thead>
              <tr>
                <th className="w-48 px-2 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Neighborhood
                </th>
                {data.heatmapCategories.map((cat) => (
                  <th
                    key={cat}
                    className="px-1.5 py-2 text-center text-[10px] font-semibold uppercase tracking-wide text-slate-300"
                  >
                    {CATEGORY_MAP.get(cat)?.shortLabel ?? cat}
                  </th>
                ))}
                <th className="w-16 px-2 py-2 text-right text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {data.heatmapRows.map((row) => (
                <tr key={row.neighborhood}>
                  <td className="rounded-lg bg-slate-900/60 px-2.5 py-2 font-medium text-slate-200 whitespace-nowrap">
                    <Link
                      href={`/cases?neighborhood=${encodeURIComponent(row.neighborhood)}`}
                      className="hover:text-teal-300 transition"
                    >
                      {row.neighborhood}
                    </Link>
                  </td>
                  {data.heatmapCategories.map((cat) => {
                    const count = row.cells[cat] ?? 0;
                    const styleClass = getHeatmapCellStyle(
                      count,
                      data.maxCellCount
                    );
                    return (
                      <td key={cat} className="p-0">
                        {count > 0 ? (
                          <Link
                            href={`/cases?neighborhood=${encodeURIComponent(
                              row.neighborhood
                            )}&category=${encodeURIComponent(cat)}`}
                            title={`${row.neighborhood} · ${cat}: ${count} report(s)`}
                            className={cn(
                              "flex h-9 items-center justify-center rounded-lg border font-mono text-xs tabular-nums transition hover:scale-[1.03] hover:brightness-125",
                              styleClass
                            )}
                          >
                            {count}
                          </Link>
                        ) : (
                          <div
                            className={cn(
                              "flex h-9 items-center justify-center rounded-lg border font-mono text-[11px]",
                              styleClass
                            )}
                          >
                            ·
                          </div>
                        )}
                      </td>
                    );
                  })}
                  <td className="rounded-lg bg-slate-900/80 px-2.5 py-2 text-right font-mono text-xs font-bold text-white tabular-nums">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* High-Risk Neighborhood Leaderboard */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              High-Risk Neighborhood Leaderboard
            </h2>
            <p className="text-xs text-slate-400">
              Composite index weighting issue volume (28%), unresolved backlog
              (22%), mean priority (28%), and critical hazard density (22%)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">#</th>
                <th className="py-2.5 px-3">Neighborhood</th>
                <th className="py-2.5 px-3">Risk Score</th>
                <th className="py-2.5 px-3">Tier</th>
                <th className="py-2.5 px-3 text-right">Total</th>
                <th className="py-2.5 px-3 text-right">Open</th>
                <th className="py-2.5 px-3 text-right">Critical</th>
                <th className="py-2.5 px-3 text-right">Avg Score</th>
                <th className="py-2.5 px-3 text-right">Resolved %</th>
                <th className="py-2.5 pl-3">Dominant Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.leaderboard.map((row) => (
                <tr
                  key={row.neighborhood}
                  className="hover:bg-slate-900/55 transition"
                >
                  <td className="py-2.5 pr-3 font-mono text-slate-500 tabular-nums">
                    {row.rank}
                  </td>
                  <td className="py-2.5 px-3">
                    <Link
                      href={`/cases?neighborhood=${encodeURIComponent(row.neighborhood)}`}
                      className="font-medium text-slate-100 hover:text-teal-300 inline-flex items-center gap-1.5"
                    >
                      <MapPin className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                      {row.neighborhood}
                    </Link>
                    <span className="ml-2 text-[10px] text-slate-500">
                      {row.zone}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 w-36">
                    <div className="flex items-center gap-2">
                      <span className="w-7 font-mono font-bold text-white tabular-nums">
                        {row.riskScore}
                      </span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            row.riskTier === "CRITICAL" && "bg-red-500",
                            row.riskTier === "HIGH" && "bg-orange-400",
                            row.riskTier === "MODERATE" && "bg-sky-400",
                            row.riskTier === "LOW" && "bg-slate-500"
                          )}
                          style={{ width: `${row.riskScore}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={cn(
                        "inline-flex rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold",
                        getRiskTierBadge(row.riskTier)
                      )}
                    >
                      {row.riskTier}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-200 tabular-nums">
                    {row.total}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-orange-300 tabular-nums">
                    {row.open}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-red-400 tabular-nums">
                    {row.critical}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-300 tabular-nums">
                    {row.avgPriority}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-emerald-300 tabular-nums">
                    {row.total > 0 ? `${row.resolutionRate}%` : "—"}
                  </td>
                  <td className="py-2.5 pl-3 text-slate-300">
                    {row.topCategory}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Historical Trend + Department Workload */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="surface-card rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-teal-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                21-Day Historical Reporting Trend
              </h2>
              <p className="text-xs text-slate-400">
                Daily volume broken down by total and resolved incidents
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.weeklyTrend}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(51,65,85,0.35)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#94A3B8", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(30,41,59,0.3)" }}
                    contentStyle={{
                      backgroundColor: "#0B1222",
                      borderColor: "#1E293B",
                      borderRadius: "10px",
                      fontSize: "12px",
                      color: "#E2E8F0",
                    }}
                  />
                  <Bar
                    dataKey="total"
                    name="Reported"
                    fill="#14B8A6"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="critical"
                    name="Critical"
                    fill="#EF4444"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-slate-900/50 animate-pulse" />
            )}
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 xl:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-sky-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                Department Workload &amp; Closure Rate
              </h2>
              <p className="text-xs text-slate-400">
                Pending vs. resolved cases across municipal wings
              </p>
            </div>
          </div>

          {data.departmentWorkload.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-400">
              No department assignments in the current view.
            </p>
          ) : (
            <div className="space-y-3">
              {data.departmentWorkload.map((dept) => (
                <Link
                  key={dept.department}
                  href={`/cases?department=${encodeURIComponent(dept.department)}`}
                  className="block rounded-xl border border-slate-800/80 bg-[#090F1D] p-3 hover:border-teal-500/35 transition"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-medium text-slate-100">
                      {dept.department}
                    </span>
                    <span className="font-mono text-[11px] text-teal-300 tabular-nums shrink-0">
                      {dept.resolutionRate}% closed
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-3 font-mono text-[10px] text-slate-400 tabular-nums">
                    <span>{dept.total} total</span>
                    <span className="text-orange-300">{dept.pending} open</span>
                    <span className="text-emerald-300">
                      {dept.resolved} resolved
                    </span>
                    {dept.criticalOpen > 0 && (
                      <span className="text-red-400 font-semibold">
                        {dept.criticalOpen} crit open
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400"
                      style={{ width: `${dept.resolutionRate}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Incident Feed */}
      <section className="surface-card rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            Recent Incident Feed
          </h2>
          <Link
            href="/cases"
            className="text-xs font-medium text-teal-400 hover:text-teal-300"
          >
            Open Case Management →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {data.recentFeed.slice(0, 8).map((item) => (
            <Link
              key={item.id}
              href={`/cases/${encodeURIComponent(item.trackingId)}`}
              className="flex items-start justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#090F1D] p-3 transition hover:border-teal-500/35"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900">
                  <CategoryIcon category={item.category} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-teal-300">
                      {item.trackingId}
                    </span>
                    <SourceBadge isSimulated={item.isSimulated} />
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 truncate text-xs font-medium text-slate-100">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {item.neighborhood} · {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
              </div>
              <PriorityBadge
                level={item.priorityLevel}
                score={item.priorityScore}
                className="shrink-0"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
