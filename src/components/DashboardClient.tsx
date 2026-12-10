"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Clock,
  Database,
  Download,
  FilePlus2,
  Flame,
  Layers,
  MapPin,
  Percent,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DashboardResponse, SourceFilter } from "@/lib/types";
import {
  cn,
  formatDurationHours,
  formatRelativeTime,
} from "@/lib/utils";
import {
  CategoryIcon,
  PriorityBadge,
  SourceBadge,
  StatusBadge,
} from "./Badges";
import { SourceSwitcher } from "./SourceSwitcher";

const STATUS_COLORS: Record<string, string> = {
  NEW: "#F43F5E",
  "UNDER REVIEW": "#F59E0B",
  ASSIGNED: "#38BDF8",
  "IN PROGRESS": "#14B8A6",
  RESOLVED: "#10B981",
};

interface DashboardClientProps {
  initialData: DashboardResponse;
}

export function DashboardClient({ initialData }: DashboardClientProps) {
  const [data, setData] = useState<DashboardResponse>(initialData);
  const [source, setSource] = useState<SourceFilter>(initialData.source);
  const [days, setDays] = useState<number>(14);
  const [loading, setLoading] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchDashboard = useCallback(
    async (nextSource: SourceFilter, nextDays: number) => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/dashboard?source=${encodeURIComponent(nextSource)}&days=${nextDays}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error("Failed to refresh dashboard.");
        const json: DashboardResponse = await res.json();
        setData(json);
      } catch {
        setNotice({
          type: "error",
          text: "Could not refresh live telemetry. Please retry.",
        });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  function handleSourceChange(next: SourceFilter) {
    setSource(next);
    void fetchDashboard(next, days);
  }

  function handleDaysChange(next: number) {
    setDays(next);
    void fetchDashboard(source, next);
  }

  async function handleDemoAction(action: "reset" | "clear") {
    setDemoBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/demo/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Demo operation failed.");
      setNotice({ type: "success", text: json.message });
      setDemoModalOpen(false);
      await fetchDashboard(source, days);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Demo operation failed.",
      });
    } finally {
      setDemoBusy(false);
    }
  }

  const { kpis } = data;
  const maxNeighborhoodTotal = Math.max(
    1,
    ...data.topNeighborhoods.map((n) => n.total)
  );

  return (
    <div className="space-y-6">
      {/* Executive Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0A1122] shadow-xl">
        <img
          src="/images/peshawar-banner.jpg"
          alt="Peshawar urban boulevard twilight view"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060A13]/95 via-[#091224]/88 to-[#0B1F33]/65" />

        <div className="relative flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/35 bg-teal-500/15 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-teal-300">
                <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
                Peshawar Command Center
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-0.5 font-mono text-[10px] text-slate-300 tabular-nums">
                <Flame className="h-3 w-3 text-orange-400" />
                {kpis.activeHotspots} Active Hotspot{kpis.activeHotspots === 1 ? "" : "s"}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              SHEHRILENS{" "}
              <span className="font-normal text-slate-300">
                Civic Intelligence
              </span>
            </h1>
            <p className="text-sm text-slate-300 sm:text-[15px]">
              Turning City Problems Into Intelligent Action — explainable
              priority triage, duplicate cluster detection, and department
              accountability across 16 Peshawar neighborhoods.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/report"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(20,184,166,0.75)] transition hover:bg-teal-400"
            >
              <FilePlus2 className="h-4 w-4" />
              Submit Report
            </Link>
            <Link
              href="/cases"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-teal-500/50 hover:bg-slate-800/80"
            >
              Case Registry
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setDemoModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20 cursor-pointer"
            >
              <Database className="h-3.5 w-3.5 text-amber-400" />
              Demo Mode
            </button>
          </div>
        </div>
      </section>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium",
            notice.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/35 bg-red-500/10 text-red-200"
          )}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] underline opacity-80 hover:opacity-100 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SourceSwitcher
            value={source}
            onChange={handleSourceChange}
            realCount={kpis.realCount}
            simulatedCount={kpis.simulatedCount}
          />
          {kpis.simulatedCount > 0 && source !== "real" && (
            <span className="text-[11px] text-slate-400">
              Includes{" "}
              <span className="font-mono text-amber-300">
                {kpis.simulatedCount}
              </span>{" "}
              clearly labeled simulated records
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-[#0B1222] p-0.5 text-xs">
            {[14, 30].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDaysChange(d)}
                className={cn(
                  "rounded-lg px-2.5 py-1 font-mono text-[11px] transition cursor-pointer",
                  days === d
                    ? "bg-slate-800 text-teal-300 font-semibold"
                    : "text-slate-400 hover:text-slate-200"
                )}
              >
                {d}D
              </button>
            ))}
          </div>
          <a
            href={`/api/reports/export?source=${encodeURIComponent(source)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0E1628] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-teal-500/40 hover:text-teal-200"
          >
            <Download className="h-3.5 w-3.5 text-teal-400" />
            Export CSV
          </a>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <section
        className={cn(
          "grid grid-cols-2 gap-3.5 lg:grid-cols-3 xl:grid-cols-6 transition-opacity",
          loading && "opacity-70"
        )}
      >
        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Total Reports
            </span>
            <Layers className="h-4 w-4 text-teal-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-white tabular-nums">
            {kpis.totalReports}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
            {kpis.realCount} real · {kpis.simulatedCount} sim
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4 border-red-500/25">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-red-300/90">
              Critical
            </span>
            <AlertOctagon className="h-4 w-4 text-red-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-red-400 tabular-nums">
            {kpis.criticalReports}
          </p>
          <p className="mt-1 text-[11px] text-red-300/75 tabular-nums">
            {kpis.openCriticalCount} unresolved now
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Pending
            </span>
            <Flame className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-orange-300 tabular-nums">
            {kpis.pendingReports}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
            {kpis.highPriorityCount} high priority total
          </p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Resolved
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-400 tabular-nums">
            {kpis.resolvedReports}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Closed &amp; verified</p>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Resolution %
            </span>
            <Percent className="h-4 w-4 text-teal-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-teal-300 tabular-nums">
            {kpis.resolutionRate}%
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-400"
              style={{ width: `${Math.min(100, kpis.resolutionRate)}%` }}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Avg Closure
            </span>
            <Clock className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-mono text-3xl font-bold text-sky-300 tabular-nums">
            {formatDurationHours(kpis.avgResolutionHours)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
            {kpis.avgResolutionHours !== null
              ? `${kpis.avgResolutionHours}h mean time`
              : "No closed cases yet"}
          </p>
        </div>
      </section>

      {/* Primary Charts Grid */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Trend Area Chart */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Reporting &amp; Resolution Velocity ({days} Days)
              </h2>
              <p className="text-xs text-slate-400">
                Daily incoming complaints vs. completed closures in PostgreSQL
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-teal-400" />
                Reported
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Resolved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                Critical
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.trendSeries}
                  margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="tealFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#14B8A6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(51,65,85,0.4)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    interval={days === 30 ? 4 : 1}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0B1222",
                      borderColor: "#1E293B",
                      borderRadius: "10px",
                      fontSize: "12px",
                      color: "#E2E8F0",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="reported"
                    name="Reported"
                    stroke="#2DD4BF"
                    strokeWidth={2}
                    fill="url(#tealFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#10B981"
                    strokeWidth={2}
                    fill="url(#emeraldFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="critical"
                    name="Critical"
                    stroke="#EF4444"
                    strokeWidth={1.75}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-slate-900/50 animate-pulse" />
            )}
          </div>
        </div>

        {/* Category Breakdown Bar Chart */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Most Reported Issue Types
              </h2>
              <p className="text-xs text-slate-400">
                Open backlog vs. resolved cases per category
              </p>
            </div>
            <Link
              href="/intelligence"
              className="text-[11px] font-medium text-teal-400 hover:text-teal-300"
            >
              Intelligence →
            </Link>
          </div>

          <div className="h-64 w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.categoryBreakdown}
                  layout="vertical"
                  margin={{ top: 0, right: 16, left: 10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(51,65,85,0.35)"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={118}
                    tick={{ fill: "#CBD5E1", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(30,41,59,0.35)" }}
                    contentStyle={{
                      backgroundColor: "#0B1222",
                      borderColor: "#1E293B",
                      borderRadius: "10px",
                      fontSize: "12px",
                      color: "#E2E8F0",
                    }}
                  />
                  <Bar
                    dataKey="open"
                    name="Open"
                    stackId="a"
                    fill="#F97316"
                    radius={[0, 0, 0, 0]}
                    barSize={16}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    stackId="a"
                    fill="#14B8A6"
                    radius={[0, 4, 4, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-slate-900/50 animate-pulse" />
            )}
          </div>
        </div>
      </section>

      {/* Secondary Row: Top Neighborhoods + Status Donut */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Top Affected Neighborhoods */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Most Affected Peshawar Neighborhoods
              </h2>
              <p className="text-xs text-slate-400">
                Select any neighborhood to filter matching cases
              </p>
            </div>
            <Link
              href="/intelligence"
              className="text-[11px] font-medium text-teal-400 hover:text-teal-300"
            >
              Full Leaderboard →
            </Link>
          </div>

          {data.topNeighborhoods.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 py-10 text-center text-xs text-slate-400">
              No reports found for this filter. Submit a real citizen report or
              load the demonstration dataset.
            </div>
          ) : (
            <div className="space-y-3">
              {data.topNeighborhoods.map((area) => {
                const barWidth = Math.max(
                  8,
                  Math.round((area.total / maxNeighborhoodTotal) * 100)
                );
                return (
                  <Link
                    key={area.neighborhood}
                    href={`/cases?neighborhood=${encodeURIComponent(area.neighborhood)}`}
                    className="group block rounded-xl border border-transparent bg-slate-900/45 px-3.5 py-2.5 transition hover:border-teal-500/30 hover:bg-slate-900/80"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-teal-400" />
                        <span className="truncate font-medium text-slate-100 group-hover:text-teal-200">
                          {area.neighborhood}
                        </span>
                        <span className="hidden sm:inline text-[10px] text-slate-500">
                          {area.zone}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
                        {area.critical > 0 && (
                          <span className="text-red-400 font-semibold">
                            {area.critical} crit
                          </span>
                        )}
                        <span className="text-orange-300">{area.open} open</span>
                        <span className="text-slate-300 font-semibold w-12 text-right">
                          {area.total} total
                        </span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          area.critical > 0
                            ? "bg-gradient-to-r from-red-500 via-orange-400 to-teal-400"
                            : "bg-gradient-to-r from-teal-500 to-cyan-400"
                        )}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Status Pipeline Donut */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-5">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-white">
              Case Lifecycle Pipeline
            </h2>
            <p className="text-xs text-slate-400">
              Current workflow stage distribution
            </p>
          </div>

          <div className="flex flex-col items-center gap-4 sm:flex-row xl:flex-col">
            <div className="relative h-48 w-48 shrink-0">
              {mounted && kpis.totalReports > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.statusBreakdown.filter((s) => s.count > 0)}
                      dataKey="count"
                      nameKey="status"
                      innerRadius={56}
                      outerRadius={80}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {data.statusBreakdown
                        .filter((s) => s.count > 0)
                        .map((entry) => (
                          <Cell
                            key={entry.status}
                            fill={STATUS_COLORS[entry.status] ?? "#64748B"}
                          />
                        ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B1222",
                        borderColor: "#1E293B",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "#E2E8F0",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full w-full items-center justify-center rounded-full border-2 border-dashed border-slate-800 text-xs text-slate-500">
                  No data
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-2xl font-bold text-white tabular-nums">
                  {kpis.totalReports}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">
                  Cases
                </span>
              </div>
            </div>

            <div className="w-full space-y-2">
              {data.statusBreakdown.map((item) => (
                <Link
                  key={item.status}
                  href={`/cases?status=${encodeURIComponent(item.status)}`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-slate-800/55 transition"
                >
                  <span className="inline-flex items-center gap-2 text-slate-200">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: STATUS_COLORS[item.status] ?? "#64748B",
                      }}
                    />
                    {item.status}
                  </span>
                  <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                    {item.count}{" "}
                    <span className="text-slate-500">({item.percentage}%)</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Operational Queues: Active Critical Alerts + Recent Feed */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        {/* Active Critical Alerts */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/15 border border-red-500/30 text-red-400">
                <AlertOctagon className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Unresolved Critical Alerts
                </h2>
                <p className="text-xs text-slate-400">
                  Highest-priority hazards ranked by rule engine score
                </p>
              </div>
            </div>
            <Link
              href="/cases?priority=CRITICAL"
              className="text-[11px] font-medium text-red-400 hover:text-red-300"
            >
              View All →
            </Link>
          </div>

          {data.criticalAlerts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 py-10 text-center text-xs text-slate-400">
              No unresolved critical alerts in the selected view.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.criticalAlerts.map((r) => (
                <Link
                  key={r.id}
                  href={`/cases/${encodeURIComponent(r.trackingId)}`}
                  className="block rounded-xl border border-red-500/20 bg-red-950/15 p-3.5 transition hover:border-red-500/45 hover:bg-red-950/25"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-teal-300">
                        {r.trackingId}
                      </span>
                      <PriorityBadge
                        level={r.priorityLevel}
                        score={r.priorityScore}
                        override={r.priorityOverride}
                      />
                      <SourceBadge isSimulated={r.isSimulated} />
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-medium text-white line-clamp-1">
                    {r.title}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-300/90 line-clamp-2">
                    {r.priorityReason}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {r.neighborhood} · {r.department ?? "Unassigned"}
                    </span>
                    <span className="font-mono">
                      {formatRelativeTime(r.createdAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Incident Feed */}
        <div className="surface-card rounded-2xl p-5 xl:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Recent Incident Stream
              </h2>
              <p className="text-xs text-slate-400">
                Latest civic submissions across Peshawar zones
              </p>
            </div>
            <Link
              href="/cases"
              className="text-[11px] font-medium text-teal-400 hover:text-teal-300"
            >
              All Cases →
            </Link>
          </div>

          {data.recentReports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 py-10 text-center text-xs text-slate-400">
              No reports submitted yet.{" "}
              <Link href="/report" className="text-teal-400 underline">
                Submit the first report
              </Link>
              .
            </div>
          ) : (
            <div className="divide-y divide-slate-800/75">
              {data.recentReports.map((r) => (
                <Link
                  key={r.id}
                  href={`/cases/${encodeURIComponent(r.trackingId)}`}
                  className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-1 transition hover:bg-slate-900/45 px-2 -mx-2 rounded-lg"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900">
                      <CategoryIcon category={r.category} className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-teal-300">
                          {r.trackingId}
                        </span>
                        <SourceBadge isSimulated={r.isSimulated} />
                        <span className="text-[11px] text-slate-500">
                          {r.neighborhood}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[13px] font-medium text-slate-100">
                        {r.title}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <PriorityBadge level={r.priorityLevel} />
                    <span className="font-mono text-[10px] text-slate-500">
                      {formatRelativeTime(r.createdAt)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Safe Demo Mode Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#0D1527] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Demonstration Dataset Controls
                </h3>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  Manage the 44 simulated Peshawar civic reports tagged with{" "}
                  <span className="font-mono text-amber-300">SIMULATED</span>.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-teal-500/30 bg-teal-500/10 p-3 text-xs text-teal-200 leading-relaxed">
              <strong className="font-semibold">Data Protection Guarantee:</strong>{" "}
              Reset and Clear actions only affect{" "}
              <code className="font-mono text-[11px]">is_simulated = true</code>{" "}
              rows. Your{" "}
              <span className="font-mono font-semibold">{kpis.realCount}</span>{" "}
              real citizen report(s) are never modified or deleted.
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <p className="font-mono text-xl font-bold text-amber-300 tabular-nums">
                  {kpis.simulatedCount}
                </p>
                <p className="text-[11px] text-slate-400">Simulated Records</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
                <p className="font-mono text-xl font-bold text-teal-300 tabular-nums">
                  {kpis.realCount}
                </p>
                <p className="text-[11px] text-slate-400">Protected Real</p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={demoBusy}
                onClick={() => handleDemoAction("reset")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                {demoBusy
                  ? "Updating dataset..."
                  : kpis.simulatedCount > 0
                    ? "Reset 44 Simulated Peshawar Reports"
                    : "Load 44 Simulated Peshawar Reports"}
              </button>

              {kpis.simulatedCount > 0 && (
                <button
                  type="button"
                  disabled={demoBusy}
                  onClick={() => handleDemoAction("clear")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-2.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear Simulated Only (Keep Real Reports)
                </button>
              )}

              <button
                type="button"
                disabled={demoBusy}
                onClick={() => setDemoModalOpen(false)}
                className="w-full rounded-xl border border-slate-800 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800/70 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
