"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FilePlus2,
  GitCompare,
  ImagePlus,
  Link2,
  Printer,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  CATEGORY_MAP,
  FOOTFALL_LEVELS,
  NEIGHBORHOOD_MAP,
  PESHAWAR_NEIGHBORHOODS,
  REPORT_CATEGORIES,
  SEVERITY_LEVELS,
} from "@/lib/constants";
import type {
  DuplicateMatch,
  FootfallLevel,
  PriorityBreakdown,
  ReportCategory,
  ReportDTO,
  SeverityLevel,
} from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";
import {
  CategoryIcon,
  EvidenceImage,
  PriorityBadge,
  SourceBadge,
  StatusBadge,
} from "./Badges";
import { PriorityBreakdownPanel } from "./PriorityBreakdownPanel";

interface PreviewPayload {
  priority: {
    score: number;
    level: string;
    reason: string;
    breakdown: PriorityBreakdown;
  };
  duplicates: DuplicateMatch[];
  recommendedDepartment: string;
}

interface SubmissionResult {
  report: ReportDTO;
  duplicates: DuplicateMatch[];
  suggestedDepartment: string | null;
}

export function SmartReportClient() {
  const [category, setCategory] = useState<ReportCategory>("Open Manholes");
  const [neighborhood, setNeighborhood] = useState<string>(
    "Qissa Khwani Bazaar"
  );
  const [footfallLevel, setFootfallLevel] = useState<FootfallLevel>("HIGH");
  const [severity, setSeverity] = useState<SeverityLevel>("HIGH");
  const [title, setTitle] = useState("");
  const [landmark, setLandmark] = useState("");
  const [description, setDescription] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [uploadedMeta, setUploadedMeta] = useState<string | null>(null);
  const [linkedDuplicateOf, setLinkedDuplicateOf] = useState<string>("");

  const [preview, setPreview] = useState<PreviewPayload | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync default footfall when neighborhood changes
  function handleNeighborhoodChange(next: string) {
    setNeighborhood(next);
    const meta = NEIGHBORHOOD_MAP.get(next);
    if (meta) {
      setFootfallLevel(meta.defaultFootfall);
    }
  }

  // Live debounced Priority & Duplicate detection against PostgreSQL
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      setPreviewLoading(true);
      try {
        const res = await fetch("/api/reports/preview-priority", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            description,
            category,
            neighborhood,
            landmark,
            footfallLevel,
            severity,
          }),
        });
        if (!res.ok) return;
        const json: PreviewPayload = await res.json();
        if (!cancelled) setPreview(json);
      } catch {
        // Silent fallback on transient preview error
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [title, description, category, neighborhood, landmark, footfallLevel, severity]);

  async function handleFileUpload(file: File) {
    setUploadError(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setUploadError("Please upload a JPEG, PNG, or WEBP photograph.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      setImageUrl(json.url);
      setUploadedMeta(
        `${json.format} · ${Math.max(1, Math.round(json.size / 1024))} KB (verified)`
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not upload photograph."
      );
    } finally {
      setUploading(false);
    }
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) void handleFileUpload(file);
    e.target.value = "";
  }

  function applySampleScenario() {
    setCategory("Open Manholes");
    setNeighborhood("Qissa Khwani Bazaar");
    setFootfallLevel("HIGH");
    setSeverity("CRITICAL");
    setTitle("Uncovered sewer manhole near Kabuli Gate pedestrian lane");
    setLandmark("Kabuli Gate main bazaar turning");
    setDescription(
      "A deep uncovered sewer manhole beside Kabuli Gate market stalls in Qissa Khwani Bazaar is endangering school children and elderly shoppers walking during rush hour."
    );
    setReporterName("Muhammad Ishaq");
    setImageUrl("/images/evidence-manhole.jpg");
    setUploadedMeta("Local sample inspection photo");
    setLinkedDuplicateOf("");
    setFieldErrors({});
    setSubmitError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          neighborhood,
          landmark: landmark || null,
          footfallLevel,
          severity,
          reporterName: reporterName || undefined,
          reporterContact: reporterContact || null,
          imageUrl: imageUrl || null,
          linkedDuplicateOf: linkedDuplicateOf || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        if (json.details) setFieldErrors(json.details);
        setSubmitError(
          json.error || "Please check required fields and try again."
        );
        return;
      }

      setResult(json as SubmissionResult);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network error while submitting report. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setResult(null);
    setTitle("");
    setLandmark("");
    setDescription("");
    setReporterName("");
    setReporterContact("");
    setImageUrl("");
    setUploadedMeta(null);
    setLinkedDuplicateOf("");
    setFieldErrors({});
    setSubmitError(null);
  }

  async function copyTrackingId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  }

  const neighborhoodMeta = NEIGHBORHOOD_MAP.get(neighborhood);
  const categoryMeta = CATEGORY_MAP.get(category);

  // --- Confirmation Receipt View ---
  if (result) {
    const { report, duplicates, suggestedDepartment } = result;
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="surface-card rounded-2xl border-emerald-500/35 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    Complaint Registered
                  </span>
                  <SourceBadge isSimulated={report.isSimulated} />
                  <StatusBadge status={report.status} />
                </div>
                <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  {report.title}
                </h1>
                <p className="mt-1 text-xs text-slate-400">
                  Logged {formatDateTime(report.createdAt)} · Protected citizen
                  record (immune to demo reset)
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-teal-500/35 bg-teal-500/10 px-4 py-3 text-left sm:text-right shrink-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-teal-300">
                Tracking ID
              </p>
              <div className="mt-1 flex items-center gap-2 sm:justify-end">
                <span className="font-mono text-xl font-bold text-white tracking-wide">
                  {report.trackingId}
                </span>
                <button
                  type="button"
                  onClick={() => copyTrackingId(report.trackingId)}
                  className="no-print rounded-lg border border-teal-500/30 bg-teal-500/15 p-1.5 text-teal-200 hover:bg-teal-500/25 cursor-pointer"
                  aria-label="Copy tracking ID"
                >
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3">
                  <p className="text-slate-400">Category</p>
                  <p className="mt-1 font-semibold text-white">
                    {report.category}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3">
                  <p className="text-slate-400">Neighborhood</p>
                  <p className="mt-1 font-semibold text-white">
                    {report.neighborhood}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3">
                  <p className="text-slate-400">Recommended Unit</p>
                  <p className="mt-1 font-semibold text-teal-300">
                    {suggestedDepartment ?? "Pending triage"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3">
                  <p className="text-slate-400">Reporter</p>
                  <p className="mt-1 font-semibold text-white">
                    {report.reporterName}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {report.description}
                </p>
                {report.landmark && (
                  <p className="mt-2 text-xs text-slate-400">
                    Landmark:{" "}
                    <span className="text-slate-200">{report.landmark}</span>
                  </p>
                )}
              </div>

              <EvidenceImage
                src={report.imageUrl}
                alt={report.title}
                className="h-48 w-full rounded-xl border border-slate-800"
              />
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-xl border border-slate-800/90 bg-slate-950/50 p-4">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-teal-300">
                  Explainable Priority Assessment
                </h2>
                <PriorityBreakdownPanel
                  breakdown={report.priorityBreakdown}
                  reason={report.priorityReason}
                />
              </div>
            </div>
          </div>

          {duplicates.length > 0 && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                <GitCompare className="h-4 w-4" />
                {duplicates.length} Similar Existing Report
                {duplicates.length === 1 ? "" : "s"} Detected (Preserved
                Separately)
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {duplicates.slice(0, 4).map((d) => (
                  <Link
                    key={d.trackingId}
                    href={`/cases/${encodeURIComponent(d.trackingId)}`}
                    className="rounded-lg border border-slate-800 bg-[#0B1222] p-3 hover:border-amber-400/40 transition"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-teal-300">
                        {d.trackingId}
                      </span>
                      <span className="font-mono font-semibold text-amber-300">
                        {d.similarityPercent}% match
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-200">
                      {d.title}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {d.suggestedAction}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="no-print flex flex-wrap items-center gap-3 border-t border-slate-800 pt-5">
            <Link
              href={`/cases/${encodeURIComponent(report.trackingId)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-teal-400 transition"
            >
              Inspect in Case Management
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/track?id=${encodeURIComponent(report.trackingId)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-100 hover:border-teal-500/40 transition"
            >
              Open Public Tracker
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Receipt
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:bg-slate-800 transition cursor-pointer ml-auto"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Main Smart Reporting Form ---
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-400">
            Citizen Intake &amp; Live Triage
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Smart Civic Issue Reporting
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Submit a verified Peshawar complaint. Priority scoring and nearby
            duplicate detection execute locally in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={applySampleScenario}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-teal-500/35 bg-teal-500/10 px-3.5 py-2 text-xs font-semibold text-teal-200 transition hover:bg-teal-500/20 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 text-teal-400" />
          Fill Sample Case
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 xl:col-span-7"
        >
          {submitError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Category Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              1. Issue Category <span className="text-red-400">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {REPORT_CATEGORIES.map((cat) => {
                const selected = category === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={cn(
                      "flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition cursor-pointer",
                      selected
                        ? "border-teal-400/60 bg-teal-500/15 text-white shadow-[inset_0_1px_0_0_rgba(45,212,191,0.2)]"
                        : "border-slate-800 bg-[#090F1D] text-slate-300 hover:border-slate-700 hover:bg-slate-900"
                    )}
                  >
                    <CategoryIcon category={cat.name} className="h-4 w-4" />
                    <span className="text-xs font-medium leading-tight">
                      {cat.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
            {categoryMeta && (
              <p className="text-[11px] text-slate-400">
                Default routing:{" "}
                <span className="text-teal-300 font-medium">
                  {categoryMeta.defaultDepartment}
                </span>{" "}
                — {categoryMeta.riskDescription}.
              </p>
            )}
          </div>

          {/* Neighborhood + Landmark */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="neighborhood"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                2. Peshawar Neighborhood <span className="text-red-400">*</span>
              </label>
              <select
                id="neighborhood"
                value={neighborhood}
                onChange={(e) => handleNeighborhoodChange(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2.5 text-sm text-slate-100 focus:border-teal-500/60 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
              >
                {PESHAWAR_NEIGHBORHOODS.map((n) => (
                  <option key={n.name} value={n.name}>
                    {n.name} ({n.zone})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="landmark"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Street / Nearby Landmark
              </label>
              <input
                id="landmark"
                type="text"
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder={
                  neighborhoodMeta?.sampleLandmark ?? "e.g., Near main chowk"
                }
                maxLength={150}
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
              />
            </div>
          </div>

          {/* Severity & Footfall */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                3. Observed Severity <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {SEVERITY_LEVELS.map((lvl) => {
                  const active = severity === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSeverity(lvl)}
                      className={cn(
                        "rounded-lg border py-2 text-[11px] font-semibold uppercase tracking-wide transition cursor-pointer",
                        active && lvl === "CRITICAL" &&
                          "border-red-500/60 bg-red-500/20 text-red-200",
                        active && lvl === "HIGH" &&
                          "border-orange-500/60 bg-orange-500/20 text-orange-200",
                        active && lvl === "MEDIUM" &&
                          "border-sky-500/60 bg-sky-500/20 text-sky-200",
                        active && lvl === "LOW" &&
                          "border-slate-500/60 bg-slate-500/25 text-slate-100",
                        !active &&
                          "border-slate-800 bg-[#090F1D] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      )}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Area Footfall Density
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {FOOTFALL_LEVELS.map((lvl) => {
                  const active = footfallLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setFootfallLevel(lvl)}
                      className={cn(
                        "rounded-lg border py-2 text-[11px] font-semibold uppercase tracking-wide transition cursor-pointer",
                        active
                          ? "border-teal-400/60 bg-teal-500/20 text-teal-200"
                          : "border-slate-800 bg-[#090F1D] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                      )}
                    >
                      {lvl}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              4. Issue Summary Title <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              type="text"
              required
              minLength={5}
              maxLength={150}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Uncovered manhole near BRT crossing blocking pedestrians"
              className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
            />
            {fieldErrors.title && (
              <p className="text-xs text-red-400">{fieldErrors.title[0]}</p>
            )}
          </div>

          {/* Detailed Description */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="description"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                5. Detailed Description <span className="text-red-400">*</span>
              </label>
              <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                {description.length}/2500
              </span>
            </div>
            <textarea
              id="description"
              required
              minLength={15}
              maxLength={2500}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the exact hazard, public safety risk (e.g., school, hospital, children, BRT corridor, exposed wire, flooding), and how long it has persisted..."
              className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none focus:ring-1 focus:ring-teal-500/40 resize-y"
            />
            {fieldErrors.description && (
              <p className="text-xs text-red-400">
                {fieldErrors.description[0]}
              </p>
            )}
          </div>

          {/* Photo Evidence Upload */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                6. Photographic Evidence (Optional)
              </label>
              {categoryMeta && !imageUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl(categoryMeta.sampleImage);
                    setUploadedMeta("Local category reference image");
                    setUploadError(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-400 hover:text-teal-300 cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  Use {categoryMeta.shortLabel} sample photo
                </button>
              )}
            </div>

            {imageUrl ? (
              <div className="relative overflow-hidden rounded-xl border border-slate-700/80 bg-[#090F1D]">
                <EvidenceImage
                  src={imageUrl}
                  alt="Attached civic evidence preview"
                  className="h-44 w-full"
                />
                <div className="flex items-center justify-between border-t border-slate-800 bg-[#0A101F]/95 px-3.5 py-2 text-xs">
                  <span className="text-slate-300">
                    {uploadedMeta ?? "Image attached"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl("");
                      setUploadedMeta(null);
                    }}
                    className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700 bg-[#090F1D]/80 px-4 py-6 text-center transition hover:border-teal-500/50 hover:bg-slate-900/60 cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={onFileInputChange}
                  className="hidden"
                />
                <Upload className="h-5 w-5 text-teal-400" />
                <p className="text-xs font-medium text-slate-200">
                  {uploading
                    ? "Verifying & storing image..."
                    : "Click to upload field photograph"}
                </p>
                <p className="text-[11px] text-slate-500">
                  Verified JPEG, PNG, or WEBP · Max 5 MB · Stored securely
                  locally
                </p>
              </div>
            )}
            {uploadError && (
              <p className="text-xs text-red-400">{uploadError}</p>
            )}
          </div>

          {/* Reporter Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="reporterName"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Reporter Name (Optional)
              </label>
              <input
                id="reporterName"
                type="text"
                maxLength={80}
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Anonymous Citizen"
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reporterContact"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Phone / Email (Optional)
              </label>
              <input
                id="reporterContact"
                type="text"
                maxLength={80}
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                placeholder="e.g., 0333-XXXXXXX"
                className="w-full rounded-xl border border-slate-800 bg-[#090F1D] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none"
              />
            </div>
          </div>

          {linkedDuplicateOf && (
            <div className="flex items-center justify-between rounded-xl border border-teal-500/35 bg-teal-500/10 px-3.5 py-2.5 text-xs text-teal-200">
              <span className="inline-flex items-center gap-2">
                <Link2 className="h-4 w-4 text-teal-400" />
                Will reference related case{" "}
                <strong className="font-mono">{linkedDuplicateOf}</strong>{" "}
                (kept as a separate record)
              </span>
              <button
                type="button"
                onClick={() => setLinkedDuplicateOf("")}
                className="text-[11px] underline hover:text-white cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          {/* Submit Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
            <p className="text-[11px] text-slate-400">
              Saved as a <span className="font-mono text-teal-300">REAL</span>{" "}
              record with unique <span className="font-mono">SL-PSH-XXXX</span>{" "}
              ID.
            </p>
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-[0_0_24px_-6px_rgba(20,184,166,0.75)] transition hover:bg-teal-400 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Submitting Report..." : "Submit Civic Report"}
            </button>
          </div>
        </form>

        {/* Live Intelligence Side Column */}
        <div className="space-y-4 xl:col-span-5">
          {/* Live Explainable Priority Card */}
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Live Priority Engine Preview
                </h2>
                <p className="text-[11px] text-slate-400">
                  6-factor deterministic scoring model (0–100)
                </p>
              </div>
              {previewLoading && (
                <span className="font-mono text-[10px] text-teal-400">
                  Calculating...
                </span>
              )}
            </div>

            {preview ? (
              <PriorityBreakdownPanel
                breakdown={preview.priority.breakdown}
                reason={preview.priority.reason}
                compact
              />
            ) : (
              <div className="h-52 rounded-xl bg-slate-900/50 animate-pulse" />
            )}
          </div>

          {/* Live Duplicate Detector Card */}
          <div className="surface-card rounded-2xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-amber-400" />
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Smart Duplicate Detection
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    TF-IDF cosine + Jaccard + neighborhood proximity
                  </p>
                </div>
              </div>
              {preview && preview.duplicates.length > 0 && (
                <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                  {preview.duplicates.length} match
                  {preview.duplicates.length === 1 ? "" : "es"}
                </span>
              )}
            </div>

            {`${title} ${description}`.trim().length < 8 ? (
              <div className="rounded-xl border border-dashed border-slate-800 bg-[#090F1D]/60 p-5 text-center text-xs text-slate-400">
                Enter a title and description to scan existing{" "}
                <span className="text-slate-200">{neighborhood}</span> reports
                for potential duplicates.
              </div>
            ) : !preview || preview.duplicates.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 text-xs text-emerald-200">
                No overlapping reports detected in{" "}
                <strong>{neighborhood}</strong>. This appears to be a distinct
                civic incident.
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-400">
                  Reports are never auto-deleted or merged. Review matches below
                  or optionally attach a reference ID:
                </p>
                {preview.duplicates.map((dup) => {
                  const isLinked = linkedDuplicateOf === dup.trackingId;
                  return (
                    <div
                      key={dup.trackingId}
                      className={cn(
                        "rounded-xl border p-3.5 space-y-2 transition",
                        dup.similarityPercent >= 74
                          ? "border-red-500/35 bg-red-950/15"
                          : "border-amber-500/30 bg-amber-950/10"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/cases/${encodeURIComponent(dup.trackingId)}`}
                            target="_blank"
                            className="font-mono text-xs font-bold text-teal-300 hover:underline"
                          >
                            {dup.trackingId}
                          </Link>
                          <PriorityBadge level={dup.priorityLevel} />
                        </div>
                        <span
                          className={cn(
                            "rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums",
                            dup.similarityPercent >= 74
                              ? "bg-red-500/20 text-red-300"
                              : "bg-amber-500/20 text-amber-300"
                          )}
                        >
                          {dup.similarityPercent}% Similar
                        </span>
                      </div>

                      <p className="text-xs font-medium text-white leading-snug">
                        {dup.title}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-slate-400">
                        <span>{dup.category}</span>
                        <span>·</span>
                        <span>{dup.neighborhood}</span>
                        <span>·</span>
                        <span>Status: {dup.status}</span>
                      </div>

                      {dup.matchedKeywords.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {dup.matchedKeywords.map((kw) => (
                            <span
                              key={kw}
                              className="rounded bg-slate-800/90 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="text-[11px] text-slate-300 leading-snug">
                        <span className="font-semibold text-amber-300">
                          Suggested:
                        </span>{" "}
                        {dup.suggestedAction}
                      </p>

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setLinkedDuplicateOf(isLinked ? "" : dup.trackingId)
                          }
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer",
                            isLinked
                              ? "border-teal-400/50 bg-teal-500/20 text-teal-200"
                              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-teal-500/40"
                          )}
                        >
                          <Link2 className="h-3 w-3" />
                          {isLinked ? "Referenced" : "Link Reference"}
                        </button>
                        <Link
                          href={`/cases/${encodeURIComponent(dup.trackingId)}`}
                          target="_blank"
                          className="text-[11px] font-medium text-teal-400 hover:text-teal-300"
                        >
                          Inspect ↗
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
