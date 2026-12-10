"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  GitCompare,
  History,
  Link2,
  MapPin,
  RefreshCw,
  Save,
  Trash2,
  User,
} from "lucide-react";
import {
  MUNICIPAL_DEPARTMENTS,
  PRIORITY_LEVELS,
  REPORT_STATUSES,
} from "@/lib/constants";
import type {
  CaseHistoryDTO,
  DuplicateMatch,
  ReportDTO,
} from "@/lib/types";
import { cn, formatDateTime, formatDurationHours } from "@/lib/utils";
import {
  CategoryIcon,
  EvidenceImage,
  PriorityBadge,
  SourceBadge,
  StatusBadge,
} from "./Badges";
import { PriorityBreakdownPanel } from "./PriorityBreakdownPanel";

interface CaseDetailClientProps {
  initialReport: ReportDTO;
  initialHistory: CaseHistoryDTO[];
  initialDuplicates: DuplicateMatch[];
}

export function CaseDetailClient({
  initialReport,
  initialHistory,
  initialDuplicates,
}: CaseDetailClientProps) {
  const router = useRouter();
  const [report, setReport] = useState<ReportDTO>(initialReport);
  const [history, setHistory] = useState<CaseHistoryDTO[]>(initialHistory);
  const [duplicates] = useState<DuplicateMatch[]>(initialDuplicates);

  const [status, setStatus] = useState(initialReport.status);
  const [department, setDepartment] = useState(initialReport.department ?? "");
  const [priorityLevel, setPriorityLevel] = useState(
    initialReport.priorityLevel
  );
  const [priorityNote, setPriorityNote] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState(
    initialReport.resolutionNotes ?? ""
  );
  const [historyNote, setHistoryNote] = useState("");
  const [actor, setActor] = useState("Muhammad Ishaq");

  const [saving, setSaving] = useState(false);
  const [recalcBusy, setRecalcBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const currentStepIdx = REPORT_STATUSES.indexOf(
    report.status as (typeof REPORT_STATUSES)[number]
  );

  const resolutionHours =
    report.resolvedAt
      ? (new Date(report.resolvedAt).getTime() -
          new Date(report.createdAt).getTime()) /
        3600000
      : null;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const payload: Record<string, unknown> = {
        status,
        department,
        resolutionNotes,
        actor: actor.trim() || "Command Officer",
      };

      if (priorityLevel !== report.priorityLevel) {
        payload.priorityLevel = priorityLevel;
        if (priorityNote.trim()) payload.priorityNote = priorityNote.trim();
      }

      if (historyNote.trim()) {
        payload.historyNote = historyNote.trim();
      }

      const res = await fetch(
        `/api/reports/${encodeURIComponent(report.trackingId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");

      setReport(json.report);
      setHistory(json.history);
      setStatus(json.report.status);
      setDepartment(json.report.department ?? "");
      setPriorityLevel(json.report.priorityLevel);
      setResolutionNotes(json.report.resolutionNotes ?? "");
      setHistoryNote("");
      setPriorityNote("");
      setFeedback({
        type: "success",
        text: "Case updated and recorded in the immutable audit trail.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleRecalculatePriority() {
    setRecalcBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/reports/${encodeURIComponent(report.trackingId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recalculatePriority: true,
            actor: "Priority Rule Engine",
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Recalculation failed.");
      setReport(json.report);
      setHistory(json.history);
      setPriorityLevel(json.report.priorityLevel);
      setFeedback({
        type: "success",
        text: `Priority recalculated: ${json.report.priorityLevel} (${json.report.priorityScore}/100).`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Recalculation failed.",
      });
    } finally {
      setRecalcBusy(false);
    }
  }

  async function handleLinkDuplicate(targetTrackingId: string) {
    const nextVal =
      report.linkedDuplicateOf === targetTrackingId ? "" : targetTrackingId;
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/reports/${encodeURIComponent(report.trackingId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            linkedDuplicateOf: nextVal,
            actor: actor.trim() || "Command Officer",
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to update link.");
      setReport(json.report);
      setHistory(json.history);
      setFeedback({
        type: "success",
        text: nextVal
          ? `Linked reference to ${nextVal}. Both records remain intact.`
          : "Removed duplicate reference link.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to link record.",
      });
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(
        `/api/reports/${encodeURIComponent(report.trackingId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete report.");
      router.push("/cases");
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/cases"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-teal-300 transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Case Registry
          </Link>
          <Link
            href={`/track?id=${encodeURIComponent(report.trackingId)}`}
            className="text-xs font-medium text-teal-400 hover:text-teal-300"
          >
            Citizen Tracker View →
          </Link>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-teal-300">
                {report.trackingId}
              </span>
              <SourceBadge isSimulated={report.isSimulated} />
              <PriorityBadge
                level={report.priorityLevel}
                score={report.priorityScore}
                override={report.priorityOverride}
              />
              <StatusBadge status={report.status} />
            </div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              {report.title}
            </h1>
            <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <CategoryIcon category={report.category} className="h-3.5 w-3.5" />
                {report.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-teal-400" />
                {report.neighborhood}
                {report.landmark ? ` — ${report.landmark}` : ""}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-500" />
                {formatDateTime(report.createdAt)}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Lifecycle Stepper */}
      <div className="surface-card rounded-2xl p-4">
        <div className="grid grid-cols-5 gap-2">
          {REPORT_STATUSES.map((step, idx) => {
            const done = idx < currentStepIdx;
            const current = idx === currentStepIdx;
            return (
              <div key={step} className="space-y-1.5">
                <div
                  className={cn(
                    "h-1.5 w-full rounded-full transition-colors",
                    done && "bg-emerald-400",
                    current &&
                      (step === "RESOLVED" ? "bg-emerald-400" : "bg-teal-400"),
                    !done && !current && "bg-slate-800"
                  )}
                />
                <div className="flex items-center gap-1">
                  {(done || (current && step === "RESOLVED")) && (
                    <Check className="h-3 w-3 text-emerald-400 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "truncate text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide",
                      current
                        ? "text-white"
                        : done
                          ? "text-emerald-300"
                          : "text-slate-500"
                    )}
                  >
                    {step}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs font-medium",
            feedback.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-red-500/35 bg-red-500/10 text-red-200"
          )}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[11px] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Two-Column Detail Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Evidence, Metadata, Priority Breakdown, Similar Cases */}
        <div className="space-y-5 xl:col-span-7">
          {/* Evidence & Description Card */}
          <div className="surface-card rounded-2xl p-5 space-y-4">
            <EvidenceImage
              src={report.imageUrl}
              alt={report.title}
              className="h-64 w-full rounded-xl border border-slate-800"
            />

            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Incident Description
              </h2>
              <p className="text-sm leading-relaxed text-slate-200">
                {report.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs pt-2 border-t border-slate-800/80">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Severity
                </p>
                <p className="mt-0.5 font-semibold text-slate-200">
                  {report.severity}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Footfall
                </p>
                <p className="mt-0.5 font-semibold text-slate-200">
                  {report.footfallLevel}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Reporter
                </p>
                <p className="mt-0.5 font-semibold text-slate-200 inline-flex items-center gap-1">
                  <User className="h-3 w-3 text-slate-400" />
                  {report.reporterName}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Resolution Time
                </p>
                <p className="mt-0.5 font-mono font-semibold text-emerald-300">
                  {resolutionHours !== null
                    ? formatDurationHours(resolutionHours)
                    : "Open"}
                </p>
              </div>
            </div>

            {report.linkedDuplicateOf && (
              <div className="flex items-center justify-between rounded-xl border border-teal-500/30 bg-teal-500/10 px-3.5 py-2.5 text-xs text-teal-200">
                <span className="inline-flex items-center gap-2">
                  <Link2 className="h-4 w-4 text-teal-400" />
                  Referenced alongside related case{" "}
                  <Link
                    href={`/cases/${encodeURIComponent(report.linkedDuplicateOf)}`}
                    className="font-mono font-bold underline"
                  >
                    {report.linkedDuplicateOf}
                  </Link>
                </span>
                <button
                  type="button"
                  onClick={() => handleLinkDuplicate(report.linkedDuplicateOf!)}
                  className="text-[11px] underline cursor-pointer"
                >
                  Unlink
                </button>
              </div>
            )}

            {report.resolutionNotes && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Official Resolution / Field Notes
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {report.resolutionNotes}
                </p>
              </div>
            )}
          </div>

          {/* Explainable Priority Engine Breakdown */}
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Explainable Priority Engine Breakdown
                </h2>
                <p className="text-xs text-slate-400">
                  Auditable rule-based score calculation for {report.trackingId}
                </p>
              </div>
              <button
                type="button"
                disabled={recalcBusy}
                onClick={handleRecalculatePriority}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-teal-300 hover:border-teal-500/40 transition disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={cn("h-3.5 w-3.5", recalcBusy && "animate-spin")}
                />
                Recalculate Score
              </button>
            </div>
            <PriorityBreakdownPanel
              breakdown={report.priorityBreakdown}
              reason={report.priorityReason}
            />
          </div>

          {/* Similar / Duplicate Candidates */}
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-amber-400" />
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Similar Nearby Reports ({duplicates.length})
                  </h2>
                  <p className="text-xs text-slate-400">
                    Non-destructive text &amp; neighborhood similarity scan
                  </p>
                </div>
              </div>
            </div>

            {duplicates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 py-6 text-center text-xs text-slate-400">
                No similar overlapping reports detected in{" "}
                {report.neighborhood}.
              </div>
            ) : (
              <div className="space-y-2.5">
                {duplicates.map((dup) => {
                  const isLinked = report.linkedDuplicateOf === dup.trackingId;
                  return (
                    <div
                      key={dup.trackingId}
                      className="rounded-xl border border-slate-800 bg-[#090F1D] p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/cases/${encodeURIComponent(dup.trackingId)}`}
                            className="font-mono text-xs font-bold text-teal-300 hover:underline"
                          >
                            {dup.trackingId}
                          </Link>
                          <StatusBadge status={dup.status} />
                          <SourceBadge isSimulated={dup.isSimulated} />
                        </div>
                        <span className="rounded-md bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300 tabular-nums">
                          {dup.similarityPercent}% match
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-100">
                        {dup.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {dup.category} · {dup.neighborhood} —{" "}
                        {dup.suggestedAction}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => handleLinkDuplicate(dup.trackingId)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer",
                            isLinked
                              ? "border-teal-400/50 bg-teal-500/20 text-teal-200"
                              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-teal-500/40"
                          )}
                        >
                          <Link2 className="h-3 w-3" />
                          {isLinked ? "Linked Reference" : "Link as Related"}
                        </button>
                        <Link
                          href={`/cases/${encodeURIComponent(dup.trackingId)}`}
                          className="text-[11px] font-medium text-teal-400 hover:text-teal-300"
                        >
                          Open Case →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Admin Workflow Action Console + Immutable Audit Log */}
        <div className="space-y-5 xl:col-span-5">
          <form
            onSubmit={handleSave}
            className="surface-card rounded-2xl p-5 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Building2 className="h-4 w-4 text-teal-400" />
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Administrative Action Console
                </h2>
                <p className="text-[11px] text-slate-400">
                  Every change persists in PostgreSQL and logs to case history
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="case-status"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Workflow Status
              </label>
              <select
                id="case-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2.5 text-sm text-white focus:border-teal-500/60 focus:outline-none"
              >
                {REPORT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="case-department"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Assigned Municipal Department
              </label>
              <select
                id="case-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2.5 text-sm text-white focus:border-teal-500/60 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {MUNICIPAL_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="case-priority"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Priority Level (Manual Override)
              </label>
              <select
                id="case-priority"
                value={priorityLevel}
                onChange={(e) => setPriorityLevel(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2.5 text-sm text-white focus:border-teal-500/60 focus:outline-none"
              >
                {PRIORITY_LEVELS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              {priorityLevel !== report.priorityLevel && (
                <input
                  type="text"
                  value={priorityNote}
                  onChange={(e) => setPriorityNote(e.target.value)}
                  placeholder="Reason for overriding engine priority..."
                  className="mt-2 w-full rounded-xl border border-amber-500/40 bg-amber-950/15 px-3 py-2 text-xs text-amber-100 placeholder:text-amber-300/60 focus:outline-none"
                />
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="resolution-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Resolution / Field Closure Notes
              </label>
              <textarea
                id="resolution-notes"
                rows={3}
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Record dispatch findings, repair action taken, crew reference, or closure details..."
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none resize-y"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="history-note"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Audit Log Note (Optional)
              </label>
              <input
                id="history-note"
                type="text"
                value={historyNote}
                onChange={(e) => setHistoryNote(e.target.value)}
                placeholder="e.g., Dispatched WSSP Zone-A field crew for inspection"
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="actor-name"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Acting Officer Name
              </label>
              <input
                id="actor-name"
                type="text"
                value={actor}
                onChange={(e) => setActor(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-xs text-slate-100 focus:border-teal-500/60 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-teal-400 disabled:opacity-50 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving Updates..." : "Save Case Update"}
            </button>

            <div className="border-t border-slate-800/80 pt-3">
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 hover:text-red-400 transition cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete this report permanently
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3 py-2">
                  <span className="text-[11px] text-red-200">
                    Delete {report.trackingId}?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleDelete}
                      className="rounded-lg bg-red-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-400 cursor-pointer"
                    >
                      {deleting ? "Deleting..." : "Confirm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-[11px] text-slate-300 hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Immutable Audit History Timeline */}
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-teal-400" />
                <h2 className="text-sm font-semibold text-white">
                  Case History &amp; Audit Trail
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                {history.length} events
              </span>
            </div>

            <ol className="relative space-y-4 border-l border-slate-800 pl-4">
              {history.map((entry) => (
                <li key={entry.id} className="relative">
                  <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#0E1628] bg-teal-400" />
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                    <span className="font-mono font-semibold text-teal-300">
                      {entry.action.replace(/_/g, " ")}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  {(entry.previousValue || entry.newValue) && (
                    <p className="mt-0.5 text-xs text-slate-200">
                      {entry.previousValue && (
                        <span className="text-slate-400">
                          {entry.previousValue} →{" "}
                        </span>
                      )}
                      <span className="font-semibold text-white">
                        {entry.newValue}
                      </span>
                    </p>
                  )}
                  {entry.note && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {entry.note}
                    </p>
                  )}
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    By {entry.actor}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
