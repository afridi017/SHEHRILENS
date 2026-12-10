import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { buildIntelligenceData } from "@/lib/analytics";
import { IntelligenceClient } from "@/components/IntelligenceClient";

export const dynamic = "force-dynamic";

export default async function IntelligencePage() {
  await ensureDatabaseReady();
  const allRows = await db
    .select()
    .from(reports)
    .orderBy(desc(reports.createdAt));

  const initialData = buildIntelligenceData(allRows, "all");
  return <IntelligenceClient initialData={initialData} />;
}
