import { NextRequest, NextResponse } from "next/server";
import { and, desc, eq, ilike, isNull, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { reports } from "@/db/schema";
import { parseSourceFilter } from "@/lib/utils";
import { sanitizeCsvCell } from "@/lib/validation";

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
      if (department === "Unassigned") conditions.push(isNull(reports.department));
      else conditions.push(eq(reports.department, department));
    }

    if (q.length > 0) {
      const pattern = `%${q.replace(/[%_]/g, "\\$&")}%`;
      const cond = or(
        ilike(reports.trackingId, pattern),
        ilike(reports.title, pattern),
        ilike(reports.description, pattern),
        ilike(reports.neighborhood, pattern),
        ilike(reports.landmark, pattern)
      );
      if (cond) conditions.push(cond);
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(reports)
            .where(and(...conditions))
            .orderBy(desc(reports.createdAt))
        : await db.select().from(reports).orderBy(desc(reports.createdAt));

    const headers = [
      "Tracking ID",
      "Record Type",
      "Title",
      "Category",
      "Neighborhood",
      "Landmark",
      "Footfall",
      "Severity",
      "Priority Level",
      "Priority Score",
      "Priority Explanation",
      "Status",
      "Assigned Department",
      "Similar Nearby Count",
      "Linked Reference",
      "Reporter Name",
      "Resolution Notes",
      "Reported At (UTC)",
      "Resolved At (UTC)",
    ];

    const lines: string[] = [headers.map(sanitizeCsvCell).join(",")];

    for (const r of rows) {
      lines.push(
        [
          r.trackingId,
          r.isSimulated ? "SIMULATED" : "REAL",
          r.title,
          r.category,
          r.neighborhood,
          r.landmark ?? "",
          r.footfallLevel,
          r.severity,
          r.priorityLevel,
          r.priorityScore,
          r.priorityReason,
          r.status,
          r.department ?? "Unassigned",
          r.similarCount,
          r.linkedDuplicateOf ?? "",
          r.reporterName,
          r.resolutionNotes ?? "",
          r.createdAt.toISOString(),
          r.resolvedAt ? r.resolvedAt.toISOString() : "",
        ]
          .map(sanitizeCsvCell)
          .join(",")
      );
    }

    const csvContent = `\uFEFF${lines.join("\r\n")}`;
    const stamp = new Date().toISOString().slice(0, 10);

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="shehrilens-peshawar-reports-${stamp}.csv"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/reports/export error:", error);
    return NextResponse.json(
      { error: "Failed to export CSV report." },
      { status: 500 }
    );
  }
}
