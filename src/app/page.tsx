import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { buildDashboardData } from "@/lib/analytics";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureDatabaseReady();
  const allRows = await db
    .select()
    .from(reports)
    .orderBy(desc(reports.createdAt));

  const initialData = buildDashboardData(allRows, "all", 14);
  return <DashboardClient initialData={initialData} />;
}
