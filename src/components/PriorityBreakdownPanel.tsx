"use client";

import { AlertTriangle, Cpu, ShieldAlert } from "lucide-react";
import type { PriorityBreakdown } from "@/lib/types";
import { cn, getPriorityColor } from "@/lib/utils";
import { PriorityBadge } from "./Badges";

interface PriorityBreakdownPanelProps {
  breakdown: PriorityBreakdown;
  reason: string;
  compact?: boolean;
  className?: string;
}

export function PriorityBreakdownPanel({
  breakdown,
  reason,
  compact = false,
  className,
}: PriorityBreakdownPanelProps) {
  const accentColor = getPriorityColor(breakdown.level);

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header score readout */}
      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#090F1D] p-3.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Cpu className="h-3.5 w-3.5 text-teal-400" />
              Priority Score
            </span>
            <PriorityBadge
              level={breakdown.level}
              override={breakdown.isManualOverride}
            />
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {reason}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <span
            className="font-mono text-3xl font-bold leading-none tabular-nums"
            style={{ color: accentColor }}
          >
            {breakdown.totalScore}
          </span>
          <span className="mt-1 font-mono text-[10px] text-slate-500">
            / 100 PTS
          </span>
        </div>
      </div>

      {/* Total bar */}
      <div className="space-y-1.5">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, Math.max(4, breakdown.totalScore))}%`,
              backgroundColor: accentColor,
            }}
          />
        </div>
        <div className="flex justify-between font-mono text-[10px] text-slate-500">
          <span>LOW (&lt;38)</span>
          <span>MED (38+)</span>
          <span>HIGH (58+)</span>
          <span>CRIT (78+)</span>
        </div>
      </div>

      {breakdown.isManualOverride && breakdown.overrideNote && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <span className="font-semibold">Manual Officer Override:</span>{" "}
            {breakdown.overrideNote}
          </div>
        </div>
      )}

      {/* Detected hazard signals */}
      {breakdown.hazardKeywords && breakdown.hazardKeywords.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 mr-1">
            <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
            Safety signals:
          </span>
          {breakdown.hazardKeywords.map((kw) => (
            <span
              key={kw}
              className="rounded-md border border-red-500/25 bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-300"
            >
              {kw}
            </span>
          ))}
        </div>
      )}

      {/* Factor-by-factor breakdown */}
      <div className={cn("space-y-2.5", compact && "space-y-2")}>
        {breakdown.factors.map((factor) => {
          const pct =
            factor.maxPoints > 0
              ? Math.round((factor.points / factor.maxPoints) * 100)
              : 0;
          return (
            <div key={factor.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  {factor.label}
                </span>
                <span className="font-mono text-[11px] text-teal-300 tabular-nums">
                  +{factor.points} / {factor.maxPoints}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800/90">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>
              {!compact && (
                <p className="text-[11px] text-slate-400 leading-snug">
                  {factor.detail}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
