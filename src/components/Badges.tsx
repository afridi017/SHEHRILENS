"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Construction,
  Droplets,
  FlaskConical,
  ImageOff,
  LightbulbOff,
  ShieldCheck,
  Trash2,
  Waves,
  Wrench,
} from "lucide-react";
import {
  cn,
  getPriorityBadgeClasses,
  getStatusBadgeClasses,
} from "@/lib/utils";

export function PriorityBadge({
  level,
  score,
  override,
  className,
}: {
  level: string;
  score?: number;
  override?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase tabular-nums",
        getPriorityBadgeClasses(level),
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          level === "CRITICAL" && "bg-red-400",
          level === "HIGH" && "bg-orange-400",
          level === "MEDIUM" && "bg-sky-400",
          level === "LOW" && "bg-slate-400"
        )}
      />
      {level}
      {typeof score === "number" && (
        <span className="font-mono text-[10px] opacity-85">{score}</span>
      )}
      {override && (
        <span className="text-[9px] opacity-80" title="Manual officer override">
          *
        </span>
      )}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase",
        getStatusBadgeClasses(status),
        className
      )}
    >
      {status}
    </span>
  );
}

export function SourceBadge({
  isSimulated,
  className,
}: {
  isSimulated: boolean;
  className?: string;
}) {
  if (isSimulated) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-amber-300",
          className
        )}
        title="Simulated demonstration record"
      >
        <FlaskConical className="h-2.5 w-2.5" />
        Simulated
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-teal-500/35 bg-teal-500/12 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal-300",
        className
      )}
      title="Real citizen-submitted report (protected from demo reset)"
    >
      <ShieldCheck className="h-2.5 w-2.5" />
      Real
    </span>
  );
}

export function CategoryIcon({
  category,
  className = "h-4 w-4",
}: {
  category: string;
  className?: string;
}) {
  switch (category) {
    case "Open Manholes":
      return <AlertTriangle className={cn("text-red-400", className)} />;
    case "Damaged Roads":
      return <Construction className={cn("text-amber-400", className)} />;
    case "Water Leakage":
      return <Droplets className={cn("text-cyan-400", className)} />;
    case "Drainage Problems":
      return <Waves className={cn("text-orange-400", className)} />;
    case "Broken Streetlights":
      return <LightbulbOff className={cn("text-violet-400", className)} />;
    case "Garbage Problems":
      return <Trash2 className={cn("text-teal-400", className)} />;
    default:
      return <Wrench className={cn("text-slate-400", className)} />;
  }
}

export function EvidenceImage({
  src,
  alt,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700/80 bg-slate-900/70 text-slate-500",
          className
        )}
      >
        <ImageOff className="h-6 w-6 text-slate-600" />
        <span className="text-xs font-medium">No photograph attached</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={cn("object-cover bg-slate-900", className)}
    />
  );
}
