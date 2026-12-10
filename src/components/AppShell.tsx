"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  ClipboardList,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { AUTHOR_PROFILE } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  sublabel: string;
  href: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Command Dashboard",
    sublabel: "Live KPIs & alerts",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Smart Report",
    sublabel: "Submit civic issue",
    href: "/report",
    icon: FilePlus2,
  },
  {
    label: "Civic Intelligence",
    sublabel: "Hotspots & heatmap",
    href: "/intelligence",
    icon: Activity,
  },
  {
    label: "Case Management",
    sublabel: "Assign & resolve",
    href: "/cases",
    icon: ClipboardList,
  },
  {
    label: "Track Complaint",
    sublabel: "Lookup by SL-PSH ID",
    href: "/track",
    icon: Search,
  },
  {
    label: "Codex Prompt & Spec",
    sublabel: "Official spec & pitch",
    href: "/spec",
    icon: FileText,
  },
];

function BrandLogo() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/25 via-cyan-500/15 to-slate-900 border border-teal-400/40 shadow-[0_0_20px_-6px_rgba(20,184,166,0.55)]">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 2.5L20 7V17L12 21.5L4 17V7L12 2.5Z"
            stroke="#2DD4BF"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3.5" stroke="#5EEAD4" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="1.25" fill="#2DD4BF" />
        </svg>
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-base font-bold tracking-wider text-white">
            SHEHRILENS
          </span>
          <span className="rounded bg-teal-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-teal-300 border border-teal-500/30">
            PSH
          </span>
        </div>
        <p className="truncate text-[11px] font-medium text-slate-400">
          Peshawar Civic Intelligence
        </p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickId, setQuickId] = useState("");

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleQuickTrack(e: FormEvent) {
    e.preventDefault();
    const cleaned = quickId.trim().toUpperCase();
    if (!cleaned) return;
    setMobileOpen(false);
    setQuickId("");
    router.push(`/track?id=${encodeURIComponent(cleaned)}`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#090F1D] border-r border-slate-800/80">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800/70">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <BrandLogo />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800/70 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick ID Lookup */}
      <div className="px-4 pt-4 pb-2">
        <form onSubmit={handleQuickTrack} className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={quickId}
            onChange={(e) => setQuickId(e.target.value)}
            placeholder="Jump to SL-PSH-1001..."
            aria-label="Quick track complaint ID"
            className="w-full rounded-lg bg-[#0E1628] border border-slate-800 pl-8 pr-3 py-2 font-mono text-xs text-slate-200 placeholder:text-slate-500 focus:border-teal-500/60 focus:outline-none focus:ring-1 focus:ring-teal-500/40"
          />
        </form>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1" aria-label="Main Navigation">
        <p className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Operations
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                active
                  ? "bg-teal-500/12 text-teal-200 border border-teal-500/30 shadow-[inset_0_1px_0_0_rgba(45,212,191,0.12)]"
                  : "text-slate-400 border border-transparent hover:bg-slate-800/55 hover:text-slate-100"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                  active
                    ? "bg-teal-500/20 text-teal-300"
                    : "bg-slate-900/80 text-slate-400 group-hover:bg-slate-800 group-hover:text-slate-200"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate text-[13px] font-medium leading-tight",
                    active ? "text-white" : "text-slate-200"
                  )}
                >
                  {item.label}
                </p>
                <p className="truncate text-[11px] text-slate-500 mt-0.5">
                  {item.sublabel}
                </p>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Engine Status & Attribution */}
      <div className="border-t border-slate-800/70 p-4 space-y-3">
        <div className="rounded-xl bg-[#0E1628]/90 border border-slate-800/90 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="text-[11px] font-semibold text-emerald-300">
              Local Engine Active
            </span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
            Deterministic scoring &amp; NLP matching. Zero external AI APIs.
          </p>
        </div>

        <Link
          href="/spec#author"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-slate-800/50 transition-colors"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-teal-300 border border-slate-700/70 font-mono text-xs font-bold">
            IB
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-200 flex items-center gap-1">
              {AUTHOR_PROFILE.name}
              <ShieldCheck className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            </p>
            <p className="truncate text-[10px] text-slate-500">
              {AUTHOR_PROFILE.alias} · {AUTHOR_PROFILE.location}
            </p>
          </div>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex civic-canvas">
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        {/* Mobile Top Header */}
        <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/80 bg-[#090F1D]/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-200 hover:border-teal-500/40"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
