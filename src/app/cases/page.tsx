import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { serializeReport } from "@/lib/utils";
import { CasesClient } from "@/components/CasesClient";

export const dynamic = "force-dynamic";

export default async function CasesPage() {
  await ensureDatabaseReady();
  const rows = await db
    .select()
    .from(reports)
    .orderBy(desc(reports.createdAt), desc(reports.id));

  const totalSimulated = rows.filter((r) => r.isSimulated).length;
  const totalReal = rows.length - totalSimulated;

  return (
    <Suspense
      fallback={
        <div className="h-96 rounded-2xl surface-card animate-pulse" />
      }
    >
      <CasesClient
        initialReports={rows.map(serializeReport)}
        totalReal={totalReal}
        totalSimulated={totalSimulated}
      />
    </Suspense>
  );
}
