import Link from "next/link";
import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { caseHistory, reports } from "@/db/schema";
import { findSimilarReports } from "@/lib/duplicate-engine";
import { serializeHistory, serializeReport } from "@/lib/utils";
import { CaseDetailClient } from "@/components/CaseDetailClient";

export const dynamic = "force-dynamic";

export default async function CaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureDatabaseReady();
  const { id } = await params;
  const trimmed = decodeURIComponent(id).trim();

  let row = null;
  if (/^\d+$/.test(trimmed)) {
    const res = await db
      .select()
      .from(reports)
      .where(eq(reports.id, Number(trimmed)))
      .limit(1);
    row = res[0] ?? null;
  } else if (/^SL-PSH-[A-Z0-9]{3,10}$/i.test(trimmed)) {
    const res = await db
      .select()
      .from(reports)
      .where(ilike(reports.trackingId, trimmed.toUpperCase()))
      .limit(1);
    row = res[0] ?? null;
  }

  if (!row) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center surface-card rounded-2xl p-8 space-y-4">
        <p className="font-mono text-xs uppercase tracking-widest text-red-400">
          404 · Record Not Found
        </p>
        <h1 className="text-xl font-bold text-white">
          No report matches &ldquo;{trimmed}&rdquo;
        </h1>
        <p className="text-sm text-slate-400">
          The tracking ID may have been removed or entered incorrectly.
        </p>
        <Link
          href="/cases"
          className="inline-flex rounded-xl bg-teal-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400 transition"
        >
          Return to Case Registry
        </Link>
      </div>
    );
  }

  const [historyRows, allRows] = await Promise.all([
    db
      .select()
      .from(caseHistory)
      .where(eq(caseHistory.reportId, row.id))
      .orderBy(desc(caseHistory.createdAt), desc(caseHistory.id)),
    db.select().from(reports),
  ]);

  const duplicates = findSimilarReports(
    {
      title: row.title,
      description: row.description,
      category: row.category,
      neighborhood: row.neighborhood,
      landmark: row.landmark,
      excludeId: row.id,
      minSimilarity: 38,
      limit: 5,
    },
    allRows
  );

  return (
    <CaseDetailClient
      initialReport={serializeReport(row)}
      initialHistory={historyRows.map(serializeHistory)}
      initialDuplicates={duplicates}
    />
  );
}
