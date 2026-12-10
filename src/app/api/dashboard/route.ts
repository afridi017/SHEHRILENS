import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { buildDashboardData } from "@/lib/analytics";
import { parseSourceFilter } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const { searchParams } = new URL(req.url);
    const source = parseSourceFilter(searchParams.get("source"));
    const rawDays = Number(searchParams.get("days") ?? "14");
    const days = Number.isFinite(rawDays) ? Math.min(30, Math.max(7, rawDays)) : 14;

    const allRows = await db
      .select()
      .from(reports)
      .orderBy(desc(reports.createdAt));

    const data = buildDashboardData(allRows, source, days);
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard telemetry." },
      { status: 500 }
    );
  }
}
