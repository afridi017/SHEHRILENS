import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, ilike, isNull, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady, generateUniqueTrackingId } from "@/db/bootstrap";
import { caseHistory, reports } from "@/db/schema";
import { CATEGORY_MAP, NEIGHBORHOOD_MAP } from "@/lib/constants";
import { findSimilarReports } from "@/lib/duplicate-engine";
import { calculatePriority } from "@/lib/priority-engine";
import { parseSourceFilter, serializeReport } from "@/lib/utils";
import { createReportSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const { searchParams } = new URL(req.url);

    const q = (searchParams.get("q") ?? "").trim();
    const status = (searchParams.get("status") ?? "").trim();
    const priority = (searchParams.get("priority") ?? "").trim();
    const category = (searchParams.get("category") ?? "").trim();
    const neighborhood = (searchParams.get("neighborhood") ?? "").trim();
    const department = (searchParams.get("department") ?? "").trim();
    const source = parseSourceFilter(searchParams.get("source"));
    const sort = (searchParams.get("sort") ?? "newest").trim();

    const conditions: SQL[] = [];

    if (source === "real") conditions.push(eq(reports.isSimulated, false));
    else if (source === "simulated") conditions.push(eq(reports.isSimulated, true));

    if (status && status !== "ALL") conditions.push(eq(reports.status, status));
    if (priority && priority !== "ALL") {
      conditions.push(eq(reports.priorityLevel, priority));
    }
    if (category && category !== "ALL") {
      conditions.push(eq(reports.category, category));
    }
    if (neighborhood && neighborhood !== "ALL") {
      conditions.push(eq(reports.neighborhood, neighborhood));
    }
    if (department && department !== "ALL") {
      if (department === "Unassigned") {
        conditions.push(isNull(reports.department));
      } else {
        conditions.push(eq(reports.department, department));
      }
    }

    if (q.length > 0) {
      const pattern = `%${q.replace(/[%_]/g, "\\$&")}%`;
      const searchCond = or(
        ilike(reports.trackingId, pattern),
        ilike(reports.title, pattern),
        ilike(reports.description, pattern),
        ilike(reports.neighborhood, pattern),
        ilike(reports.landmark, pattern),
        ilike(reports.reporterName, pattern)
      );
      if (searchCond) conditions.push(searchCond);
    }

    let orderClause = desc(reports.createdAt);
    if (sort === "oldest") orderClause = asc(reports.createdAt);
    else if (sort === "priority_desc") orderClause = desc(reports.priorityScore);
    else if (sort === "priority_asc") orderClause = asc(reports.priorityScore);
    else if (sort === "updated") orderClause = desc(reports.updatedAt);

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(reports)
            .where(and(...conditions))
            .orderBy(orderClause, desc(reports.id))
        : await db
            .select()
            .from(reports)
            .orderBy(orderClause, desc(reports.id));

    return NextResponse.json({
      reports: rows.map(serializeReport),
      total: rows.length,
    });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json(
      { error: "Failed to fetch civic reports." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseReady();
    const body = await req.json();
    const parsed = createReportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed. Please review the report fields.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const now = new Date();
    const footfallLevel =
      input.footfallLevel ??
      NEIGHBORHOOD_MAP.get(input.neighborhood)?.defaultFootfall ??
      "MEDIUM";

    // Run live duplicate detection across existing records (non-destructive)
    const existingRows = await db.select().from(reports);
    const duplicates = findSimilarReports(
      {
        title: input.title,
        description: input.description,
        category: input.category,
        neighborhood: input.neighborhood,
        landmark: input.landmark ?? null,
        minSimilarity: 38,
        limit: 5,
      },
      existingRows
    );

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
      footfallLevel,
      similarCount: sameAreaClusterCount,
      createdAt: now,
      now,
    });

    const trackingId = await generateUniqueTrackingId();
    const suggestedDepartment =
      CATEGORY_MAP.get(input.category)?.defaultDepartment ?? null;

    const cleanLinked =
      input.linkedDuplicateOf && input.linkedDuplicateOf.length > 0
        ? input.linkedDuplicateOf.toUpperCase()
        : null;

    const [created] = await db
      .insert(reports)
      .values({
        trackingId,
        title: input.title,
        category: input.category,
        description: input.description,
        neighborhood: input.neighborhood,
        landmark: input.landmark && input.landmark.length > 0 ? input.landmark : null,
        footfallLevel,
        severity: input.severity,
        priorityScore: priority.score,
        priorityLevel: priority.level,
        priorityOverride: false,
        priorityReason: priority.reason,
        priorityBreakdown: priority.breakdown,
        status: "NEW",
        department: null,
        reporterName: input.reporterName,
        reporterContact: input.reporterContact ?? null,
        imageUrl: input.imageUrl && input.imageUrl.length > 0 ? input.imageUrl : null,
        resolutionNotes: null,
        linkedDuplicateOf: cleanLinked,
        similarCount: sameAreaClusterCount,
        isSimulated: false,
        createdAt: now,
        updatedAt: now,
        resolvedAt: null,
      })
      .returning();

    await db.insert(caseHistory).values({
      reportId: created.id,
      action: "CREATED",
      actor: input.reporterName,
      previousValue: null,
      newValue: "NEW",
      note: `Citizen complaint submitted for ${input.neighborhood}. Priority Engine computed ${priority.level} (${priority.score}/100).${
        duplicates.length > 0
          ? ` ${duplicates.length} potential related report(s) flagged for review.`
          : ""
      }${
        suggestedDepartment
          ? ` Recommended department: ${suggestedDepartment}.`
          : ""
      }`,
      createdAt: now,
    });

    if (cleanLinked) {
      await db.insert(caseHistory).values({
        reportId: created.id,
        action: "DUPLICATE_FLAGGED",
        actor: input.reporterName,
        previousValue: null,
        newValue: cleanLinked,
        note: `Manually referenced alongside existing report ${cleanLinked} (kept separate, not auto-merged).`,
        createdAt: new Date(now.getTime() + 1000),
      });
    }

    return NextResponse.json(
      {
        report: serializeReport(created),
        duplicates,
        suggestedDepartment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reports error:", error);
    return NextResponse.json(
      { error: "Failed to submit civic report." },
      { status: 500 }
    );
  }
}
