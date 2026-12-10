"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Copy,
  FileCode2,
  Globe,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Presentation,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AUTHOR_PROFILE } from "@/lib/constants";
import {
  CODEX_PROMPT_FULLSTACK,
  CODEX_PROMPT_PYTHON,
  JUDGE_PITCH,
} from "@/lib/prompt-content";
import { cn } from "@/lib/utils";

type PromptEdition = "python" | "fullstack";

export function SpecClient() {
  const [edition, setEdition] = useState<PromptEdition>("python");
  const [copied, setCopied] = useState(false);

  const activePrompt =
    edition === "python" ? CODEX_PROMPT_PYTHON : CODEX_PROMPT_FULLSTACK;
  const wordCount = activePrompt.trim().split(/\s+/).length;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activePrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API fallback
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-400">
          Official Build Specification &amp; Evaluation Brief
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          SHEHRILENS Codex Prompt &amp; System Spec
        </h1>
        <p className="max-w-3xl text-sm text-slate-400">
          Direct, production-grade specification ready to paste into Codex with
          zero fluff or filler instructions, alongside the live 2–3 minute
          evaluation script and technical Q&amp;A.
        </p>
      </div>

      {/* Section 1: Official Codex Prompt */}
      <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-teal-500/35 bg-teal-500/12 text-teal-300">
              <FileCode2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">
                Production-Ready Codex Prompt
              </h2>
              <p className="text-xs text-slate-400">
                Refined executive spec · {wordCount} words · Direct execution
                format
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-800 bg-[#090F1D] p-1">
              <button
                type="button"
                onClick={() => {
                  setEdition("python");
                  setCopied(false);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                  edition === "python"
                    ? "bg-teal-500/20 text-teal-200 border border-teal-500/35"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                )}
              >
                Python · Streamlit
              </button>
              <button
                type="button"
                onClick={() => {
                  setEdition("fullstack");
                  setCopied(false);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                  edition === "fullstack"
                    ? "bg-teal-500/20 text-teal-200 border border-teal-500/35"
                    : "text-slate-400 hover:text-slate-200 border border-transparent"
                )}
              >
                Next.js · PostgreSQL
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer",
                copied
                  ? "bg-emerald-500 text-slate-950"
                  : "bg-teal-500 text-slate-950 hover:bg-teal-400"
              )}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied Prompt
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy for Codex
                </>
              )}
            </button>
          </div>
        </div>

        <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-800/90 bg-[#070C17] p-4 sm:p-5 font-mono text-xs leading-relaxed text-slate-200 selection:bg-teal-500/30">
          {activePrompt}
        </pre>
      </section>

      {/* Section 2: Judge Presentation Script */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4 xl:col-span-7">
          <div className="flex items-center gap-2">
            <Presentation className="h-4 w-4 text-teal-400" />
            <div>
              <h2 className="text-sm font-semibold text-white">
                2–3 Minute Live Demonstration Script
              </h2>
              <p className="text-xs text-slate-400">
                Click any step to jump straight to that module in the live
                platform
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-teal-500/30 bg-teal-500/8 p-4">
            <p className="text-[10px] font-mono font-semibold uppercase tracking-widest text-teal-300">
              30-Second Opening Pitch
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-100 sm:text-[13px]">
              &ldquo;{JUDGE_PITCH.elevator30s}&rdquo;
            </p>
          </div>

          <div className="space-y-2.5">
            {JUDGE_PITCH.demoSteps.map((s) => (
              <Link
                key={s.step}
                href={s.route}
                className="group flex items-start gap-3 rounded-xl border border-slate-800/80 bg-[#090F1D] p-3.5 transition hover:border-teal-500/40"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 border border-teal-500/30 font-mono text-xs font-bold text-teal-300">
                  {s.step}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-white group-hover:text-teal-200 flex items-center gap-1">
                      {s.title}
                      <ArrowUpRight className="h-3 w-3 opacity-60" />
                    </h3>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      ~{s.duration}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {s.action}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Technical Q&A + Roadmap */}
        <div className="space-y-5 xl:col-span-5">
          <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-orange-400" />
              <h2 className="text-sm font-semibold text-white">
                5 Key Technical Evaluation Q&amp;As
              </h2>
            </div>

            <div className="space-y-3">
              {JUDGE_PITCH.technicalQA.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-800/90 bg-[#090F1D] p-3.5 space-y-1.5"
                >
                  <p className="text-xs font-semibold text-slate-100">
                    Q{i + 1}. {item.q}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-teal-400" />
              <h2 className="text-sm font-semibold text-white">
                Planned Production Roadmap
              </h2>
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              {JUDGE_PITCH.futureRoadmap.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Section 3: Author Profile */}
      <section id="author" className="surface-card rounded-2xl p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/40 bg-teal-500/15 font-mono text-sm font-bold text-teal-300">
                IB
              </span>
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                  {AUTHOR_PROFILE.name} ({AUTHOR_PROFILE.alias})
                  <ShieldCheck className="h-4 w-4 text-teal-400" />
                </h2>
                <p className="text-xs text-teal-300">{AUTHOR_PROFILE.role}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-300 pt-1">
              Cybersecurity Enthusiast and Software Developer in{" "}
              {AUTHOR_PROFILE.location}, currently pursuing Web &amp; App
              Development at {AUTHOR_PROFILE.affiliation}. Focused on combining
              full-stack software engineering, Python tooling, and defensive
              security across modern web platforms.
            </p>
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-teal-400" />
                {AUTHOR_PROFILE.location}
              </span>
              <a
                href={`mailto:${AUTHOR_PROFILE.email}`}
                className="inline-flex items-center gap-1.5 hover:text-teal-300"
              >
                <Mail className="h-3.5 w-3.5 text-teal-400" />
                {AUTHOR_PROFILE.email}
              </a>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px]">
                <Phone className="h-3.5 w-3.5 text-teal-400" />
                {AUTHOR_PROFILE.phone}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href={AUTHOR_PROFILE.portfolio}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090F1D] px-3 py-2 text-xs font-medium text-slate-200 hover:border-teal-500/40 hover:text-teal-200 transition"
            >
              <Globe className="h-3.5 w-3.5 text-teal-400" />
              Portfolio
            </a>
            <a
              href={AUTHOR_PROFILE.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090F1D] px-3 py-2 text-xs font-medium text-slate-200 hover:border-teal-500/40 hover:text-teal-200 transition"
            >
              <Code2 className="h-3.5 w-3.5 text-teal-400" />
              GitHub
            </a>
            <a
              href={AUTHOR_PROFILE.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#090F1D] px-3 py-2 text-xs font-medium text-slate-200 hover:border-teal-500/40 hover:text-teal-200 transition"
            >
              <Briefcase className="h-3.5 w-3.5 text-teal-400" />
              LinkedIn
            </a>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-800 pt-4 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          {Object.entries(AUTHOR_PROFILE.skills).map(([group, list]) => (
            <div key={group} className="space-y-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {group}
              </p>
              <div className="flex flex-wrap gap-1">
                {list.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-slate-800 bg-[#090F1D] px-2 py-0.5 text-[11px] text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
