import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CaseHistoryRecord, ReportRecord } from "@/db/schema";
import type { CaseHistoryDTO, ReportDTO, SourceFilter } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function serializeReport(row: ReportRecord): ReportDTO {
  return {
    id: row.id,
    trackingId: row.trackingId,
    title: row.title,
    category: row.category,
    description: row.description,
    neighborhood: row.neighborhood,
    landmark: row.landmark,
    footfallLevel: row.footfallLevel,
    severity: row.severity,
    priorityScore: row.priorityScore,
    priorityLevel: row.priorityLevel,
    priorityOverride: row.priorityOverride,
    priorityReason: row.priorityReason,
    priorityBreakdown: row.priorityBreakdown,
    status: row.status,
    department: row.department,
    reporterName: row.reporterName,
    reporterContact: row.reporterContact,
    imageUrl: row.imageUrl,
    resolutionNotes: row.resolutionNotes,
    linkedDuplicateOf: row.linkedDuplicateOf,
    similarCount: row.similarCount,
    isSimulated: row.isSimulated,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    resolvedAt: row.resolvedAt ? row.resolvedAt.toISOString() : null,
  };
}

export function serializeHistory(row: CaseHistoryRecord): CaseHistoryDTO {
  return {
    id: row.id,
    reportId: row.reportId,
    action: row.action,
    actor: row.actor,
    previousValue: row.previousValue,
    newValue: row.newValue,
    note: row.note,
    createdAt: row.createdAt.toISOString(),
  };
}

export function parseSourceFilter(raw: string | null): SourceFilter {
  if (raw === "real" || raw === "simulated") return raw;
  return "all";
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
  });
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  if (Number.isNaN(diffMs)) return "—";
  const minutes = Math.max(0, Math.floor(diffMs / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatShortDate(iso);
}

export function formatDurationHours(hours: number | null | undefined): string {
  if (hours === null || hours === undefined || Number.isNaN(hours)) return "—";
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))}m`;
  if (hours < 24) return `${hours.toFixed(1)}h`;
  const days = hours / 24;
  return `${days.toFixed(1)}d`;
}

export function getPriorityBadgeClasses(level: string): string {
  switch (level) {
    case "CRITICAL":
      return "bg-red-500/15 text-red-400 border-red-500/35";
    case "HIGH":
      return "bg-orange-500/15 text-orange-400 border-orange-500/35";
    case "MEDIUM":
      return "bg-sky-500/15 text-sky-400 border-sky-500/35";
    default:
      return "bg-slate-500/15 text-slate-300 border-slate-500/30";
  }
}

export function getStatusBadgeClasses(status: string): string {
  switch (status) {
    case "NEW":
      return "bg-rose-500/12 text-rose-300 border-rose-500/30";
    case "UNDER REVIEW":
      return "bg-amber-500/12 text-amber-300 border-amber-500/30";
    case "ASSIGNED":
      return "bg-sky-500/12 text-sky-300 border-sky-500/30";
    case "IN PROGRESS":
      return "bg-teal-500/15 text-teal-300 border-teal-500/35";
    case "RESOLVED":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
    default:
      return "bg-slate-500/15 text-slate-300 border-slate-500/30";
  }
}

export function getPriorityColor(level: string): string {
  switch (level) {
    case "CRITICAL":
      return "#EF4444";
    case "HIGH":
      return "#F97316";
    case "MEDIUM":
      return "#38BDF8";
    default:
      return "#94A3B8";
  }
}
