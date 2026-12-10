"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldAlert,
} from "lucide-react";
import { REPORT_STATUSES } from "@/lib/constants";
import type { CaseHistoryDTO, ReportDTO } from "@/lib/types";
import { cn, formatDateTime, formatDurationHours } from "@/lib/utils";
import {
  CategoryIcon,
  EvidenceImage,
  PriorityBadge,
  SourceBadge,
  StatusBadge,
} from "./Badges";

interface SampleIdItem {
  trackingId: string;
  title: string;
  status: string;
  priorityLevel: string;
  isSimulated: boolean;
}

export function TrackClient({ samples }: { samples: SampleIdItem[] }) {
  const searchParams = useSearchParams();
  const initialId = (searchParams.get("id") ?? "").trim().toUpperCase();

  const [query, setQuery] = useState(initialId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ReportDTO | null>(null);
  const [history, setHistory] = useState<CaseHistoryDTO[]>([]);

  const lookup = useCallback(async (raw: string) => {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(cleaned)}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setReport(null);
        setHistory([]);
        setError(
          json.error || `No complaint found matching tracking ID "${cleaned}".`
        );
        return;
      }
      setReport(json.report);
      setHistory(json.history ?? []);
    } catch {
      setError("Failed to look up complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialId) {
      setQuery(initialId);
      void lookup(initialId);
    }
  }, [initialId, lookup]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void lookup(query);
  }

  const stepIndex = report
    ? REPORT_STATUSES.indexOf(report.status as (typeof REPORT_STATUSES)[number])
    : -1;

  const resolutionHours =
    report?.resolvedAt
      ? (new Date(report.resolvedAt).getTime() -
          new Date(report.createdAt).getTime()) /
        3600000
      : null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header & Search Card */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            Citizen Transparency Portal
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Track Civic Complaint Status
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Enter your unique <span className="font-mono text-slate-200">SL-PSH-XXXX</span>{" "}
            tracking ID to inspect real-time workflow progress, priority
            explanation, and assigned municipal department.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Tracking ID (e.g., SL-PSH-1001)"
              aria-label="Tracking ID"
              className="w-full rounded-xl border border-slate-700/90 bg-[#090F1D] pl-10 pr-4 py-3 font-mono text-sm uppercase tracking-wider text-white placeholder:normal-case placeholder:tracking-normal placeholder:font-sans placeholder:text-slate-500 focus:border-teal-500/70 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-xs font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Search className="h-4 w-4" />
            {loading ? "Searching..." : "Track Complaint"}
          </button>
        </form>

        {samples.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-[11px] font-medium text-slate-400">
              Recent tracking IDs:
            </p>
            <div className="flex flex-wrap gap-2">
              {samples.map((s) => (
                <button
                  key={s.trackingId}
                  type="button"
                  onClick={() => {
                    setQuery(s.trackingId);
                    void lookup(s.trackingId);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition cursor-pointer",
                    query.toUpperCase() === s.trackingId
                      ? "border-teal-400/60 bg-teal-500/15 text-teal-200"
                      : "border-slate-800 bg-[#090F1D] text-slate-300 hover:border-slate-700 hover:text-white"
                  )}
                >
                  <span>{s.trackingId}</span>
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      s.status === "RESOLVED"
                        ? "bg-emerald-400"
                        : s.priorityLevel === "CRITICAL"
                          ? "bg-red-400"
                          : "bg-orange-400"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-200">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Tracking Result */}
      {report && (
        <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col gap-3 border-b border-slate-800 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-teal-300">
                  {report.trackingId}
                </span>
                <SourceBadge isSimulated={report.isSimulated} />
                <PriorityBadge
                  level={report.priorityLevel}
                  score={report.priorityScore}
                />
                <StatusBadge status={report.status} />
              </div>
              <h2 className="text-xl font-bold text-white">{report.title}</h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <CategoryIcon category={report.category} className="h-3.5 w-3.5" />
                  {report.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-teal-400" />
                  {report.neighborhood}
                  {report.landmark ? ` (${report.landmark})` : ""}
                </span>
              </div>
            </div>

            <Link
              href={`/cases/${encodeURIComponent(report.trackingId)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 hover:border-teal-500/40 transition shrink-0"
            >
              Manage Case
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 5-Stage Visual Stepper */}
          <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-4">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Resolution Progress
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
              {REPORT_STATUSES.map((step, i) => {
                const completed = i < stepIndex;
                const active = i === stepIndex;
                return (
                  <div
                    key={step}
                    className={cn(
                      "rounded-xl border p-3 transition",
                      active && step === "RESOLVED"
                        ? "border-emerald-400/50 bg-emerald-500/15"
                        : active
                          ? "border-teal-400/50 bg-teal-500/15"
                          : completed
                            ? "border-emerald-500/25 bg-emerald-500/5"
                            : "border-slate-800/80 bg-slate-900/40"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-500">
                        0{i + 1}
                      </span>
                      {(completed || (active && step === "RESOLVED")) && (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      )}
                    </div>
                    <p
                      className={cn(
                        "mt-1 text-[11px] font-semibold uppercase tracking-wide",
                        active
                          ? "text-white"
                          : completed
                            ? "text-emerald-300"
                            : "text-slate-500"
                      )}
                    >
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Metadata */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3.5">
              <p className="text-slate-400 inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-teal-400" />
                Assigned Department
              </p>
              <p className="mt-1 font-semibold text-white">
                {report.department ?? "Pending Dispatch"}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3.5">
              <p className="text-slate-400 inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-sky-400" />
                Submitted On
              </p>
              <p className="mt-1 font-mono text-[11px] font-semibold text-white">
                {formatDateTime(report.createdAt)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3.5">
              <p className="text-slate-400 inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Resolution Status
              </p>
              <p className="mt-1 font-semibold text-emerald-300">
                {resolutionHours !== null
                  ? `Closed in ${formatDurationHours(resolutionHours)}`
                  : "Active Investigation"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
            <div className="space-y-4 md:col-span-7">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Priority Justification
                </p>
                <p className="mt-1 rounded-xl border border-slate-800 bg-[#090F1D] p-3 text-xs leading-relaxed text-slate-200">
                  {report.priorityReason}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Reported Details
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-200">
                  {report.description}
                </p>
              </div>

              {report.resolutionNotes && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                    Official Resolution Note
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-100">
                    {report.resolutionNotes}
                  </p>
                </div>
              )}
            </div>

            <div className="md:col-span-5">
              <EvidenceImage
                src={report.imageUrl}
                alt={report.title}
                className="h-52 w-full rounded-xl border border-slate-800"
              />
            </div>
          </div>

          {/* Public Timeline */}
          <div className="border-t border-slate-800 pt-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-300">
              Activity Updates ({history.length})
            </h3>
            <div className="space-y-2.5">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex flex-col gap-1 rounded-xl border border-slate-800/80 bg-[#090F1D] px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold text-teal-300">
                      {h.action.replace(/_/g, " ")}
                    </span>
                    {h.newValue && (
                      <span className="ml-2 font-medium text-white">
                        {h.previousValue ? `${h.previousValue} → ` : ""}
                        {h.newValue}
                      </span>
                    )}
                    {h.note && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {h.note}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">
                    {formatDateTime(h.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
