import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { findSimilarReports } from "@/lib/duplicate-engine";
import { duplicateCheckSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const body = await req.json();
    const parsed = duplicateCheckSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid duplicate check parameters." },
        { status: 400 }
      );
    }

    const { title, description, category, neighborhood, landmark, excludeId } =
      parsed.data;

    if (`${title} ${description}`.trim().length < 8) {
      return NextResponse.json({ duplicates: [] });
    }

    const candidates = await db.select().from(reports);
    const duplicates = findSimilarReports(
      {
        title,
        description,
        category,
        neighborhood,
        landmark: landmark ?? null,
        excludeId,
        minSimilarity: 38,
        limit: 5,
      },
      candidates
    );

    return NextResponse.json({ duplicates });
  } catch (error) {
    console.error("POST /api/reports/check-duplicates error:", error);
    return NextResponse.json(
      { error: "Duplicate scan failed." },
      { status: 500 }
    );
  }
}
