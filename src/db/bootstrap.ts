import crypto from "crypto";
import { eq, sql } from "drizzle-orm";
import { db } from "./index";
import { caseHistory, reports, systemMeta } from "./schema";
import { NEIGHBORHOOD_MAP } from "@/lib/constants";
import { SIMULATED_PESHAWAR_REPORTS } from "@/lib/demo-data";
import {
  findSimilarReports,
  type DuplicateCandidate,
} from "@/lib/duplicate-engine";
import { calculatePriority } from "@/lib/priority-engine";

const DEMO_META_KEY = "demo_initialized_v1";

let schemaEnsuredPromise: Promise<void> | null = null;

async function ensureTablesExist(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "reports" (
      "id" serial PRIMARY KEY NOT NULL,
      "tracking_id" varchar(24) NOT NULL UNIQUE,
      "title" varchar(160) NOT NULL,
      "category" varchar(64) NOT NULL,
      "description" text NOT NULL,
      "neighborhood" varchar(80) NOT NULL,
      "landmark" varchar(160),
      "footfall_level" varchar(16) NOT NULL DEFAULT 'MEDIUM',
      "severity" varchar(16) NOT NULL,
      "priority_score" integer NOT NULL,
      "priority_level" varchar(16) NOT NULL,
      "priority_override" boolean NOT NULL DEFAULT false,
      "priority_reason" text NOT NULL,
      "priority_breakdown" jsonb NOT NULL,
      "status" varchar(24) NOT NULL DEFAULT 'NEW',
      "department" varchar(80),
      "reporter_name" varchar(80) NOT NULL DEFAULT 'Anonymous Citizen',
      "reporter_contact" varchar(80),
      "image_url" varchar(255),
      "resolution_notes" text,
      "linked_duplicate_of" varchar(24),
      "similar_count" integer NOT NULL DEFAULT 0,
      "is_simulated" boolean NOT NULL DEFAULT false,
      "created_at" timestamp with time zone NOT NULL DEFAULT now(),
      "updated_at" timestamp with time zone NOT NULL DEFAULT now(),
      "resolved_at" timestamp with time zone
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "case_history" (
      "id" serial PRIMARY KEY NOT NULL,
      "report_id" integer NOT NULL REFERENCES "reports"("id") ON DELETE CASCADE,
      "action" varchar(64) NOT NULL,
      "actor" varchar(80) NOT NULL DEFAULT 'System Engine',
      "previous_value" text,
      "new_value" text,
      "note" text,
      "created_at" timestamp with time zone NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "system_meta" (
      "key" varchar(64) PRIMARY KEY NOT NULL,
      "value" text NOT NULL,
      "updated_at" timestamp with time zone NOT NULL DEFAULT now()
    );
  `);

  await db.execute(sql`CREATE INDEX IF NOT EXISTS "reports_neighborhood_idx" ON "reports" ("neighborhood");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "reports_category_idx" ON "reports" ("category");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "reports_status_idx" ON "reports" ("status");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "reports_priority_idx" ON "reports" ("priority_level");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "reports_simulated_idx" ON "reports" ("is_simulated");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "reports_created_at_idx" ON "reports" ("created_at");`);
  await db.execute(sql`CREATE INDEX IF NOT EXISTS "case_history_report_id_idx" ON "case_history" ("report_id");`);
}

export async function ensureDatabaseReady(): Promise<void> {
  if (!schemaEnsuredPromise) {
    schemaEnsuredPromise = (async () => {
      await ensureTablesExist();
      const existingMeta = await db
        .select()
        .from(systemMeta)
        .where(eq(systemMeta.key, DEMO_META_KEY))
        .limit(1);

      if (existingMeta.length === 0) {
        const countRes = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(reports);
        const total = countRes[0]?.count ?? 0;
        if (total === 0) {
          await insertSimulatedDataset();
        }
        await db
          .insert(systemMeta)
          .values({ key: DEMO_META_KEY, value: "true" })
          .onConflictDoNothing();
      }
    })().catch((err) => {
      schemaEnsuredPromise = null;
      throw err;
    });
  }
  await schemaEnsuredPromise;
}

async function insertSimulatedDataset(): Promise<number> {
  const now = new Date();
  const nowMs = now.getTime();

  // Build candidate pool so cluster similarity is genuinely evaluated by our NLP engine
  const seedCandidates: DuplicateCandidate[] = SIMULATED_PESHAWAR_REPORTS.map(
    (s, idx) => ({
      id: -(idx + 1),
      trackingId: s.trackingId,
      title: s.title,
      category: s.category,
      description: s.description,
      neighborhood: s.neighborhood,
      landmark: s.landmark,
      status: s.status,
      priorityLevel: s.severity,
      priorityScore: 50,
      isSimulated: true,
      createdAt: new Date(nowMs - s.hoursAgo * 60 * 60 * 1000),
    })
  );

  // Include any existing real reports in candidate comparison without modifying them
  const existingReal = await db
    .select()
    .from(reports)
    .where(eq(reports.isSimulated, false));

  const realCandidates: DuplicateCandidate[] = existingReal.map((r) => ({
    id: r.id,
    trackingId: r.trackingId,
    title: r.title,
    category: r.category,
    description: r.description,
    neighborhood: r.neighborhood,
    landmark: r.landmark,
    status: r.status,
    priorityLevel: r.priorityLevel,
    priorityScore: r.priorityScore,
    isSimulated: false,
    createdAt: r.createdAt,
  }));

  const allCandidates = [...seedCandidates, ...realCandidates];
  let insertedCount = 0;

  for (const s of SIMULATED_PESHAWAR_REPORTS) {
    const createdAt = new Date(nowMs - s.hoursAgo * 60 * 60 * 1000);
    const resolvedAt =
      s.status === "RESOLVED" && s.resolvedAfterHours
        ? new Date(
            Math.min(
              nowMs - 30 * 60 * 1000,
              createdAt.getTime() + s.resolvedAfterHours * 60 * 60 * 1000
            )
          )
        : null;

    const footfall =
      s.footfallLevel ??
      NEIGHBORHOOD_MAP.get(s.neighborhood)?.defaultFootfall ??
      "MEDIUM";

    const similarMatches = findSimilarReports(
      {
        title: s.title,
        description: s.description,
        category: s.category,
        neighborhood: s.neighborhood,
        landmark: s.landmark,
        excludeTrackingId: s.trackingId,
        minSimilarity: 45,
        limit: 5,
      },
      allCandidates
    );

    const sameAreaSimilarCount = similarMatches.filter(
      (m) => m.sameNeighborhood && m.sameCategory
    ).length;

    const priority = calculatePriority({
      category: s.category,
      severity: s.severity,
      neighborhood: s.neighborhood,
      title: s.title,
      description: s.description,
      landmark: s.landmark,
      footfallLevel: footfall,
      similarCount: sameAreaSimilarCount,
      createdAt,
      resolvedAt,
      now,
    });

    const updatedAt = resolvedAt
      ? resolvedAt
      : s.status === "NEW"
        ? createdAt
        : new Date(
            Math.min(
              nowMs - 15 * 60 * 1000,
              createdAt.getTime() + Math.min(s.hoursAgo * 0.4, 12) * 3600 * 1000
            )
          );

    const [inserted] = await db
      .insert(reports)
      .values({
        trackingId: s.trackingId,
        title: s.title,
        category: s.category,
        description: s.description,
        neighborhood: s.neighborhood,
        landmark: s.landmark,
        footfallLevel: footfall,
        severity: s.severity,
        priorityScore: priority.score,
        priorityLevel: priority.level,
        priorityOverride: false,
        priorityReason: priority.reason,
        priorityBreakdown: priority.breakdown,
        status: s.status,
        department: s.department,
        reporterName: s.reporterName,
        reporterContact: null,
        imageUrl: s.imageUrl,
        resolutionNotes: s.resolutionNotes ?? null,
        linkedDuplicateOf: null,
        similarCount: sameAreaSimilarCount,
        isSimulated: true,
        createdAt,
        updatedAt,
        resolvedAt,
      })
      .onConflictDoNothing({ target: reports.trackingId })
      .returning({ id: reports.id });

    if (inserted) {
      insertedCount++;
      const historyRows: Array<typeof caseHistory.$inferInsert> = [
        {
          reportId: inserted.id,
          action: "CREATED",
          actor: s.reporterName,
          previousValue: null,
          newValue: "NEW",
          note: `[SIMULATED] Complaint registered in ${s.neighborhood}. Engine scored ${priority.level} (${priority.score}/100).`,
          createdAt,
        },
      ];

      if (s.department) {
        historyRows.push({
          reportId: inserted.id,
          action: "DEPARTMENT_ASSIGNED",
          actor: "Civic Dispatch Desk",
          previousValue: "Unassigned",
          newValue: s.department,
          note: `Routed to ${s.department} based on category (${s.category}) and zone protocol.`,
          createdAt: new Date(createdAt.getTime() + 2 * 3600 * 1000),
        });
      }

      if (s.status !== "NEW") {
        historyRows.push({
          reportId: inserted.id,
          action: "STATUS_CHANGED",
          actor: "Command Officer",
          previousValue: "NEW",
          newValue: s.status,
          note:
            s.status === "RESOLVED" && s.resolutionNotes
              ? s.resolutionNotes
              : `Case status progressed to ${s.status}.`,
          createdAt: updatedAt,
        });
      }

      await db.insert(caseHistory).values(historyRows);
    }
  }

  return insertedCount;
}

/**
 * Safely deletes ONLY simulated demo reports (is_simulated = true)
 * and re-inserts the baseline 44 simulated Peshawar records.
 * Real citizen reports (is_simulated = false) are NEVER modified or deleted.
 */
export async function resetSimulatedReports(): Promise<{
  deletedSimulated: number;
  insertedSimulated: number;
  preservedReal: number;
}> {
  await ensureTablesExist();

  const deleted = await db
    .delete(reports)
    .where(eq(reports.isSimulated, true))
    .returning({ id: reports.id });

  const insertedSimulated = await insertSimulatedDataset();

  const realCountRes = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reports)
    .where(eq(reports.isSimulated, false));

  await db
    .insert(systemMeta)
    .values({ key: DEMO_META_KEY, value: "true", updatedAt: new Date() })
    .onConflictDoUpdate({
      target: systemMeta.key,
      set: { value: "true", updatedAt: new Date() },
    });

  return {
    deletedSimulated: deleted.length,
    insertedSimulated,
    preservedReal: realCountRes[0]?.count ?? 0,
  };
}

/**
 * Safely clears ONLY simulated demo reports while preserving all real citizen submissions.
 */
export async function clearSimulatedReports(): Promise<{
  deletedSimulated: number;
  preservedReal: number;
}> {
  await ensureTablesExist();

  const deleted = await db
    .delete(reports)
    .where(eq(reports.isSimulated, true))
    .returning({ id: reports.id });

  const realCountRes = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(reports)
    .where(eq(reports.isSimulated, false));

  await db
    .insert(systemMeta)
    .values({ key: DEMO_META_KEY, value: "cleared", updatedAt: new Date() })
    .onConflictDoUpdate({
      target: systemMeta.key,
      set: { value: "cleared", updatedAt: new Date() },
    });

  return {
    deletedSimulated: deleted.length,
    preservedReal: realCountRes[0]?.count ?? 0,
  };
}

/**
 * Generates a unique, human-readable civic tracking ID in the format SL-PSH-XXXX
 */
export async function generateUniqueTrackingId(): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt++) {
    const num = crypto.randomInt(2000, 9999);
    const candidate = `SL-PSH-${num}`;
    const exists = await db
      .select({ id: reports.id })
      .from(reports)
      .where(eq(reports.trackingId, candidate))
      .limit(1);
    if (exists.length === 0) return candidate;
  }
  const hex = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SL-PSH-${hex}`;
}
