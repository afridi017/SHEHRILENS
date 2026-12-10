import { NextRequest, NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { buildIntelligenceData } from "@/lib/analytics";
import { parseSourceFilter } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const { searchParams } = new URL(req.url);
    const source = parseSourceFilter(searchParams.get("source"));

    const allRows = await db
      .select()
      .from(reports)
      .orderBy(desc(reports.createdAt));

    const data = buildIntelligenceData(allRows, source);
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/intelligence error:", error);
    return NextResponse.json(
      { error: "Failed to compute civic intelligence analytics." },
      { status: 500 }
    );
  }
}
