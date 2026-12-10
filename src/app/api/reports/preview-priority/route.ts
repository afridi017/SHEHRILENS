import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { CATEGORY_MAP } from "@/lib/constants";
import { findSimilarReports } from "@/lib/duplicate-engine";
import { calculatePriority } from "@/lib/priority-engine";
import { priorityPreviewSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const body = await req.json();
    const parsed = priorityPreviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid priority preview input." },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const candidates = await db.select().from(reports);

    const hasText = `${input.title} ${input.description}`.trim().length >= 8;
    const duplicates = hasText
      ? findSimilarReports(
          {
            title: input.title,
            description: input.description,
            category: input.category,
            neighborhood: input.neighborhood,
            landmark: input.landmark ?? null,
            minSimilarity: 38,
            limit: 5,
          },
          candidates
        )
      : [];

    const sameAreaClusterCount = duplicates.filter(
      (d) => d.sameNeighborhood && d.sameCategory
    ).length;

    const priority = calculatePriority({
      category: input.category,
      severity: input.severity,
      neighborhood: input.neighborhood,
      title: input.title,
      description: input.description,
      landmark: input.landmark ?? null,
      footfallLevel: input.footfallLevel,
      similarCount: sameAreaClusterCount,
    });

    return NextResponse.json({
      priority,
      duplicates,
      recommendedDepartment:
        CATEGORY_MAP.get(input.category)?.defaultDepartment ??
        "PDA (Peshawar Dev. Authority)",
    });
  } catch (error) {
    console.error("POST /api/reports/preview-priority error:", error);
    return NextResponse.json(
      { error: "Failed to preview priority calculation." },
      { status: 500 }
    );
  }
}
