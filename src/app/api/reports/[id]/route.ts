import { NextRequest, NextResponse } from "next/server";
import { desc, eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { ensureDatabaseReady } from "@/db/bootstrap";
import { caseHistory, reports, type ReportRecord } from "@/db/schema";
import { findSimilarReports } from "@/lib/duplicate-engine";
import { calculatePriority } from "@/lib/priority-engine";
import type { PriorityLevel } from "@/lib/types";
import { serializeHistory, serializeReport } from "@/lib/utils";
import { updateReportSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

async function findReportByIdentifier(
  rawId: string
): Promise<ReportRecord | null> {
  const trimmed = decodeURIComponent(rawId).trim();
  if (/^\d+$/.test(trimmed)) {
    const num = Number(trimmed);
    const found = await db
      .select()
      .from(reports)
      .where(eq(reports.id, num))
      .limit(1);
    return found[0] ?? null;
  }
  if (/^SL-PSH-[A-Z0-9]{3,10}$/i.test(trimmed)) {
    const found = await db
      .select()
      .from(reports)
      .where(ilike(reports.trackingId, trimmed.toUpperCase()))
      .limit(1);
    return found[0] ?? null;
  }
  return null;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabaseReady();
    const { id } = await context.params;
    const report = await findReportByIdentifier(id);

    if (!report) {
      return NextResponse.json(
        { error: "Report not found for the given identifier." },
        { status: 404 }
      );
    }

    const [historyRows, allRows] = await Promise.all([
      db
        .select()
        .from(caseHistory)
        .where(eq(caseHistory.reportId, report.id))
        .orderBy(desc(caseHistory.createdAt), desc(caseHistory.id)),
      db.select().from(reports),
    ]);

    const duplicates = findSimilarReports(
      {
        title: report.title,
        description: report.description,
        category: report.category,
        neighborhood: report.neighborhood,
        landmark: report.landmark,
        excludeId: report.id,
        minSimilarity: 38,
        limit: 5,
      },
      allRows
    );

    return NextResponse.json({
      report: serializeReport(report),
      history: historyRows.map(serializeHistory),
      duplicates,
    });
  } catch (error) {
    console.error("GET /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to inspect report." },
      { status: 500 }
    );
  }
}

const OVERRIDE_BASE_SCORE: Record<PriorityLevel, number> = {
  CRITICAL: 88,
  HIGH: 68,
  MEDIUM: 48,
  LOW: 26,
};

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabaseReady();
    const { id } = await context.params;
    const existing = await findReportByIdentifier(id);

    if (!existing) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    const body = await req.json();
    const parsed = updateReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid update payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const now = new Date();
    const actor = input.actor || "Command Officer";

    let nextStatus = existing.status;
    let nextResolvedAt = existing.resolvedAt;
    let nextDepartment = existing.department;
    let nextResolutionNotes = existing.resolutionNotes;
    let nextPriorityLevel = existing.priorityLevel;
    let nextPriorityScore = existing.priorityScore;
    let nextPriorityOverride = existing.priorityOverride;
    let nextPriorityReason = existing.priorityReason;
    let nextPriorityBreakdown = existing.priorityBreakdown;
    let nextSimilarCount = existing.similarCount;
    let nextLinkedDuplicate = existing.linkedDuplicateOf;

    const historyEntries: Array<typeof caseHistory.$inferInsert> = [];

    // Status change
    if (input.status !== undefined && input.status !== existing.status) {
      nextStatus = input.status;
      if (input.status === "RESOLVED") {
        nextResolvedAt = existing.resolvedAt ?? now;
      } else if (existing.status === "RESOLVED") {
        nextResolvedAt = null;
      }
      historyEntries.push({
        reportId: existing.id,
        action: "STATUS_CHANGED",
        actor,
        previousValue: existing.status,
        newValue: input.status,
        note:
          input.historyNote ||
          (input.status === "RESOLVED" && input.resolutionNotes
            ? input.resolutionNotes
            : `Workflow status updated from ${existing.status} to ${input.status}.`),
        createdAt: now,
      });
    }

    // Department assignment
    if (input.department !== undefined) {
      const normalizedDept =
        input.department && input.department.trim().length > 0
          ? input.department.trim()
          : null;
      if (normalizedDept !== existing.department) {
        nextDepartment = normalizedDept;
        historyEntries.push({
          reportId: existing.id,
          action: "DEPARTMENT_ASSIGNED",
          actor,
          previousValue: existing.department ?? "Unassigned",
          newValue: normalizedDept ?? "Unassigned",
          note: normalizedDept
            ? `Case assigned to ${normalizedDept}.`
            : "Department assignment cleared.",
          createdAt: new Date(now.getTime() + 100),
        });
      }
    }

    // Recalculate priority from live DB
    if (input.recalculatePriority) {
      const allRows = await db.select().from(reports);
      const matches = findSimilarReports(
        {
          title: existing.title,
          description: existing.description,
          category: existing.category,
          neighborhood: existing.neighborhood,
          landmark: existing.landmark,
          excludeId: existing.id,
          minSimilarity: 45,
          limit: 5,
        },
        allRows
      );
      nextSimilarCount = matches.filter(
        (m) => m.sameNeighborhood && m.sameCategory
      ).length;

      const recalc = calculatePriority({
        category: existing.category,
        severity: existing.severity,
        neighborhood: existing.neighborhood,
        title: existing.title,
        description: existing.description,
        landmark: existing.landmark,
        footfallLevel: existing.footfallLevel,
        similarCount: nextSimilarCount,
        createdAt: existing.createdAt,
        resolvedAt: nextResolvedAt,
        now,
      });

      const prevLabel = `${existing.priorityLevel} (${existing.priorityScore}/100)`;
      const newLabel = `${recalc.level} (${recalc.score}/100)`;
      nextPriorityLevel = recalc.level;
      nextPriorityScore = recalc.score;
      nextPriorityOverride = false;
      nextPriorityReason = recalc.reason;
      nextPriorityBreakdown = recalc.breakdown;

      historyEntries.push({
        reportId: existing.id,
        action: "PRIORITY_RECALCULATED",
        actor: "Priority Rule Engine",
        previousValue: prevLabel,
        newValue: newLabel,
        note: `Priority recomputed using current aging (${recalc.breakdown.hoursOpen}h) and ${nextSimilarCount} similar area report(s).`,
        createdAt: new Date(now.getTime() + 200),
      });
    } else if (
      input.priorityLevel !== undefined &&
      input.priorityLevel !== existing.priorityLevel
    ) {
      const level = input.priorityLevel as PriorityLevel;
      const overrideScore = OVERRIDE_BASE_SCORE[level];
      const prevLabel = `${existing.priorityLevel} (${existing.priorityScore}/100)`;
      const newLabel = `${level} (${overrideScore}/100)`;
      const justification =
        input.priorityNote?.trim() ||
        `Officer manual override from ${existing.priorityLevel} to ${level}.`;

      nextPriorityLevel = level;
      nextPriorityScore = overrideScore;
      nextPriorityOverride = true;
      nextPriorityReason = `${level} (${overrideScore}/100) [Manual Override]: ${justification}`;
      nextPriorityBreakdown = {
        ...existing.priorityBreakdown,
        totalScore: overrideScore,
        level,
        isManualOverride: true,
        overrideNote: justification,
      };

      historyEntries.push({
        reportId: existing.id,
        action: "PRIORITY_UPDATED",
        actor,
        previousValue: prevLabel,
        newValue: newLabel,
        note: justification,
        createdAt: new Date(now.getTime() + 200),
      });
    }

    // Linked duplicate reference (strictly non-destructive)
    if (input.linkedDuplicateOf !== undefined) {
      const cleanRef =
        input.linkedDuplicateOf && input.linkedDuplicateOf.length > 0
          ? input.linkedDuplicateOf.toUpperCase()
          : null;
      if (cleanRef !== existing.trackingId && cleanRef !== existing.linkedDuplicateOf) {
        nextLinkedDuplicate = cleanRef;
        historyEntries.push({
          reportId: existing.id,
          action: "DUPLICATE_FLAGGED",
          actor,
          previousValue: existing.linkedDuplicateOf ?? "None",
          newValue: cleanRef ?? "Unlinked",
          note: cleanRef
            ? `Linked as related/duplicate reference to ${cleanRef}. Both records remain preserved.`
            : "Removed related duplicate reference link.",
          createdAt: new Date(now.getTime() + 300),
        });
      }
    }

    // Resolution notes
    if (input.resolutionNotes !== undefined) {
      const cleanNotes =
        input.resolutionNotes && input.resolutionNotes.trim().length > 0
          ? input.resolutionNotes.trim()
          : null;
      if (cleanNotes !== existing.resolutionNotes) {
        nextResolutionNotes = cleanNotes;
        if (
          historyEntries.every((h) => h.action !== "STATUS_CHANGED") ||
          !input.historyNote
        ) {
          historyEntries.push({
            reportId: existing.id,
            action: "NOTE_ADDED",
            actor,
            previousValue: existing.resolutionNotes ? "Previous note updated" : null,
            newValue: cleanNotes ? "Resolution note saved" : "Resolution note cleared",
            note: cleanNotes ?? "Cleared resolution notes.",
            createdAt: new Date(now.getTime() + 400),
          });
        }
      }
    }

    // Standalone audit note if provided without other status change
    if (
      input.historyNote &&
      input.historyNote.trim().length > 0 &&
      !historyEntries.some((h) => h.action === "STATUS_CHANGED")
    ) {
      historyEntries.push({
        reportId: existing.id,
        action: "NOTE_ADDED",
        actor,
        previousValue: null,
        newValue: "Officer Update",
        note: input.historyNote.trim(),
        createdAt: new Date(now.getTime() + 500),
      });
    }

    const [updated] = await db
      .update(reports)
      .set({
        status: nextStatus,
        resolvedAt: nextResolvedAt,
        department: nextDepartment,
        resolutionNotes: nextResolutionNotes,
        priorityLevel: nextPriorityLevel,
        priorityScore: nextPriorityScore,
        priorityOverride: nextPriorityOverride,
        priorityReason: nextPriorityReason,
        priorityBreakdown: nextPriorityBreakdown,
        similarCount: nextSimilarCount,
        linkedDuplicateOf: nextLinkedDuplicate,
        updatedAt: now,
      })
      .where(eq(reports.id, existing.id))
      .returning();

    if (historyEntries.length > 0) {
      await db.insert(caseHistory).values(historyEntries);
    }

    const historyRows = await db
      .select()
      .from(caseHistory)
      .where(eq(caseHistory.reportId, existing.id))
      .orderBy(desc(caseHistory.createdAt), desc(caseHistory.id));

    return NextResponse.json({
      report: serializeReport(updated),
      history: historyRows.map(serializeHistory),
    });
  } catch (error) {
    console.error("PATCH /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update civic report." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureDatabaseReady();
    const { id } = await context.params;
    const existing = await findReportByIdentifier(id);

    if (!existing) {
      return NextResponse.json({ error: "Report not found." }, { status: 404 });
    }

    await db.delete(reports).where(eq(reports.id, existing.id));
    return NextResponse.json({
      deleted: true,
      trackingId: existing.trackingId,
    });
  } catch (error) {
    console.error("DELETE /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete report." },
      { status: 500 }
    );
  }
}
