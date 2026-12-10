import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { TrackClient } from "@/components/TrackClient";

export const dynamic = "force-dynamic";

export default async function TrackPage() {
  await ensureDatabaseReady();
  const rows = await db
    .select({
      trackingId: reports.trackingId,
      title: reports.title,
      status: reports.status,
      priorityLevel: reports.priorityLevel,
      isSimulated: reports.isSimulated,
    })
    .from(reports)
    .orderBy(desc(reports.createdAt))
    .limit(6);

  return (
    <Suspense
      fallback={<div className="h-72 rounded-2xl surface-card animate-pulse" />}
    >
      <TrackClient samples={rows} />
    </Suspense>
  );
}
