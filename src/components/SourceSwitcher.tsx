"use client";

import type { SourceFilter } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SourceSwitcherProps {
  value: SourceFilter;
  onChange: (next: SourceFilter) => void;
  realCount?: number;
  simulatedCount?: number;
  className?: string;
}

export function SourceSwitcher({
  value,
  onChange,
  realCount,
  simulatedCount,
  className,
}: SourceSwitcherProps) {
  const totalCount =
    typeof realCount === "number" && typeof simulatedCount === "number"
      ? realCount + simulatedCount
      : undefined;

  const options: Array<{ id: SourceFilter; label: string; count?: number }> = [
    { id: "all", label: "All Records", count: totalCount },
    { id: "real", label: "Real Only", count: realCount },
    { id: "simulated", label: "Simulated", count: simulatedCount },
  ];

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-xl border border-slate-800 bg-[#0B1222] p-1 gap-0.5",
        className
      )}
      role="group"
      aria-label="Record source filter"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              active
                ? "bg-teal-500/20 text-teal-200 border border-teal-500/35"
                : "text-slate-400 border border-transparent hover:text-slate-200 hover:bg-slate-800/50"
            )}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" && (
              <span
                className={cn(
                  "rounded px-1.5 py-0.2 font-mono text-[10px] tabular-nums",
                  active
                    ? "bg-teal-500/25 text-teal-200"
                    : "bg-slate-800/90 text-slate-400"
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
