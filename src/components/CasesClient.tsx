"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Download,
  FilePlus2,
  FilterX,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  CATEGORY_NAMES,
  MUNICIPAL_DEPARTMENTS,
  NEIGHBORHOOD_NAMES,
  PRIORITY_LEVELS,
  REPORT_STATUSES,
} from "@/lib/constants";
import type { ReportDTO, SourceFilter } from "@/lib/types";
import { cn, formatRelativeTime, parseSourceFilter } from "@/lib/utils";
import {
  CategoryIcon,
  PriorityBadge,
  SourceBadge,
  StatusBadge,
} from "./Badges";
import { SourceSwitcher } from "./SourceSwitcher";

interface CasesClientProps {
  initialReports: ReportDTO[];
  totalReal: number;
  totalSimulated: number;
}

export function CasesClient({
  initialReports,
  totalReal,
  totalSimulated,
}: CasesClientProps) {
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [status, setStatus] = useState(searchParams.get("status") ?? "ALL");
  const [priority, setPriority] = useState(
    searchParams.get("priority") ?? "ALL"
  );
  const [category, setCategory] = useState(
    searchParams.get("category") ?? "ALL"
  );
  const [neighborhood, setNeighborhood] = useState(
    searchParams.get("neighborhood") ?? "ALL"
  );
  const [department, setDepartment] = useState(
    searchParams.get("department") ?? "ALL"
  );
  const [source, setSource] = useState<SourceFilter>(
    parseSourceFilter(searchParams.get("source"))
  );
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  const [reports, setReports] = useState<ReportDTO[]>(initialReports);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [didInit, setDidInit] = useState(false);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status !== "ALL") params.set("status", status);
    if (priority !== "ALL") params.set("priority", priority);
    if (category !== "ALL") params.set("category", category);
    if (neighborhood !== "ALL") params.set("neighborhood", neighborhood);
    if (department !== "ALL") params.set("department", department);
    if (source !== "all") params.set("source", source);
    if (sort !== "newest") params.set("sort", sort);
    return params.toString();
  }, [q, status, priority, category, neighborhood, department, source, sort]);

  useEffect(() => {
    // Run fetch immediately if URL carried initial query filters, otherwise on filter edits
    const hasInitialParams =
      Boolean(searchParams.toString()) ||
      q.trim().length > 0 ||
      status !== "ALL" ||
      priority !== "ALL" ||
      category !== "ALL" ||
      neighborhood !== "ALL" ||
      department !== "ALL" ||
      source !== "all" ||
      sort !== "newest";

    if (!didInit) {
      setDidInit(true);
      if (!hasInitialParams) return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const qs = buildQueryString();
        const res = await fetch(`/api/reports${qs ? `?${qs}` : ""}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to filter reports.");
        const json = await res.json();
        if (!cancelled) setReports(json.reports ?? []);
      } catch {
        if (!cancelled) {
          setError("Could not load filtered reports. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    buildQueryString,
    didInit,
    searchParams,
    q,
    status,
    priority,
    category,
    neighborhood,
    department,
    source,
    sort,
  ]);

  function clearFilters() {
    setQ("");
    setStatus("ALL");
    setPriority("ALL");
    setCategory("ALL");
    setNeighborhood("ALL");
    setDepartment("ALL");
    setSource("all");
    setSort("newest");
  }

  const hasActiveFilters =
    q.trim().length > 0 ||
    status !== "ALL" ||
    priority !== "ALL" ||
    category !== "ALL" ||
    neighborhood !== "ALL" ||
    department !== "ALL" ||
    source !== "all";

  const exportQuery = buildQueryString();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            Municipal Triage &amp; Records
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Case Management Registry
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search, filter, assign departments, update statuses, review audit
            logs, and export formula-safe CSV reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/reports/export${exportQuery ? `?${exportQuery}` : ""}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0E1628] px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-teal-500/40 hover:text-teal-200"
          >
            <Download className="h-3.5 w-3.5 text-teal-400" />
            Export CSV ({reports.length})
          </a>
          <Link
            href="/report"
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-teal-400"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            New Report
          </Link>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="surface-card rounded-2xl p-4 space-y-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search tracking ID (SL-PSH-1001), title, description, landmark, or reporter..."
              className="w-full rounded-xl border border-slate-800 bg-[#090F1D] pl-10 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
            />
          </div>

          <SourceSwitcher
            value={source}
            onChange={setSource}
            realCount={totalReal}
            simulatedCount={totalSimulated}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6">
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-200 focus:border-teal-500/50 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            {REPORT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-200 focus:border-teal-500/50 focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            {PRIORITY_LEVELS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-200 focus:border-teal-500/50 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {CATEGORY_NAMES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by neighborhood"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-200 focus:border-teal-500/50 focus:outline-none"
          >
            <option value="ALL">All Neighborhoods</option>
            {NEIGHBORHOOD_NAMES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-200 focus:border-teal-500/50 focus:outline-none"
          >
            <option value="ALL">All Departments</option>
            <option value="Unassigned">Unassigned</option>
            {MUNICIPAL_DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort order"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-200 focus:border-teal-500/50 focus:outline-none"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="priority_desc">Sort: Highest Priority</option>
            <option value="priority_asc">Sort: Lowest Priority</option>
            <option value="updated">Sort: Recently Updated</option>
            <option value="oldest">Sort: Oldest First</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-teal-400" />
            Showing{" "}
            <strong className="font-mono text-white tabular-nums">
              {reports.length}
            </strong>{" "}
            matching {reports.length === 1 ? "report" : "reports"}
            {loading && (
              <span className="ml-2 font-mono text-[11px] text-teal-400">
                Updating...
              </span>
            )}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-400 hover:text-teal-300 cursor-pointer"
            >
              <FilterX className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Registry Table */}
      <div
        className={cn(
          "surface-card overflow-hidden rounded-2xl transition-opacity",
          loading && "opacity-75"
        )}
      >
        {reports.length === 0 ? (
          <div className="py-16 text-center space-y-2 px-4">
            <p className="text-sm font-medium text-slate-200">
              No civic reports match the active filters.
            </p>
            <p className="text-xs text-slate-400">
              Try clearing your filter criteria or submit a new citizen report.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-teal-500/35 bg-teal-500/10 px-3.5 py-2 text-xs font-medium text-teal-200 hover:bg-teal-500/20 cursor-pointer"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-[#090F1D]/90 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pl-5 pr-3">Tracking ID</th>
                  <th className="py-3 px-3">Issue &amp; Category</th>
                  <th className="py-3 px-3">Neighborhood</th>
                  <th className="py-3 px-3">Priority</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3 text-right">Reported</th>
                  <th className="py-3 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {reports.map((r) => (
                  <tr
                    key={r.id}
                    className="group hover:bg-slate-900/55 transition"
                  >
                    <td className="py-3.5 pl-5 pr-3 whitespace-nowrap align-top">
                      <Link
                        href={`/cases/${encodeURIComponent(r.trackingId)}`}
                        className="font-mono text-xs font-semibold text-teal-300 hover:underline block"
                      >
                        {r.trackingId}
                      </Link>
                      <div className="mt-1">
                        <SourceBadge isSimulated={r.isSimulated} />
                      </div>
                    </td>
                    <td className="py-3.5 px-3 max-w-xs align-top">
                      <Link
                        href={`/cases/${encodeURIComponent(r.trackingId)}`}
                        className="font-medium text-slate-100 group-hover:text-teal-200 line-clamp-1 text-[13px]"
                      >
                        {r.title}
                      </Link>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px] text-slate-400">
                        <CategoryIcon
                          category={r.category}
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        <span>{r.category}</span>
                        {r.similarCount > 0 && (
                          <span className="rounded bg-amber-500/15 px-1.5 py-0.2 font-mono text-[10px] text-amber-300">
                            {r.similarCount} similar
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 align-top">
                      <p className="font-medium text-slate-200 whitespace-nowrap">
                        {r.neighborhood}
                      </p>
                      {r.landmark && (
                        <p className="mt-0.5 truncate max-w-[170px] text-[11px] text-slate-500">
                          {r.landmark}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap align-top">
                      <PriorityBadge
                        level={r.priorityLevel}
                        score={r.priorityScore}
                        override={r.priorityOverride}
                      />
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap align-top">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3.5 px-3 align-top text-slate-300 max-w-[170px]">
                      {r.department ? (
                        <span className="line-clamp-1">{r.department}</span>
                      ) : (
                        <span className="text-slate-500 italic">
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap text-right font-mono text-[11px] text-slate-400 align-top">
                      {formatRelativeTime(r.createdAt)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 whitespace-nowrap text-right align-top">
                      <Link
                        href={`/cases/${encodeURIComponent(r.trackingId)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-teal-500/50 hover:text-teal-200"
                      >
                        Inspect
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
