import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import type { PriorityBreakdown } from "@/lib/types";

export const reports = pgTable(
  "reports",
  {
    id: serial("id").primaryKey(),
    trackingId: varchar("tracking_id", { length: 24 }).notNull().unique(),
    title: varchar("title", { length: 160 }).notNull(),
    category: varchar("category", { length: 64 }).notNull(),
    description: text("description").notNull(),
    neighborhood: varchar("neighborhood", { length: 80 }).notNull(),
    landmark: varchar("landmark", { length: 160 }),
    footfallLevel: varchar("footfall_level", { length: 16 })
      .notNull()
      .default("MEDIUM"),
    severity: varchar("severity", { length: 16 }).notNull(),
    priorityScore: integer("priority_score").notNull(),
    priorityLevel: varchar("priority_level", { length: 16 }).notNull(),
    priorityOverride: boolean("priority_override").notNull().default(false),
    priorityReason: text("priority_reason").notNull(),
    priorityBreakdown: jsonb("priority_breakdown")
      .$type<PriorityBreakdown>()
      .notNull(),
    status: varchar("status", { length: 24 }).notNull().default("NEW"),
    department: varchar("department", { length: 80 }),
    reporterName: varchar("reporter_name", { length: 80 })
      .notNull()
      .default("Anonymous Citizen"),
    reporterContact: varchar("reporter_contact", { length: 80 }),
    imageUrl: varchar("image_url", { length: 255 }),
    resolutionNotes: text("resolution_notes"),
    linkedDuplicateOf: varchar("linked_duplicate_of", { length: 24 }),
    similarCount: integer("similar_count").notNull().default(0),
    isSimulated: boolean("is_simulated").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [
    index("reports_neighborhood_idx").on(table.neighborhood),
    index("reports_category_idx").on(table.category),
    index("reports_status_idx").on(table.status),
    index("reports_priority_idx").on(table.priorityLevel),
    index("reports_simulated_idx").on(table.isSimulated),
    index("reports_created_at_idx").on(table.createdAt),
  ]
);

export const caseHistory = pgTable(
  "case_history",
  {
    id: serial("id").primaryKey(),
    reportId: integer("report_id")
      .notNull()
      .references(() => reports.id, { onDelete: "cascade" }),
    action: varchar("action", { length: 64 }).notNull(),
    actor: varchar("actor", { length: 80 }).notNull().default("System Engine"),
    previousValue: text("previous_value"),
    newValue: text("new_value"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("case_history_report_id_idx").on(table.reportId)]
);

export const systemMeta = pgTable("system_meta", {
  key: varchar("key", { length: 64 }).primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type ReportRecord = typeof reports.$inferSelect;
export type NewReportRecord = typeof reports.$inferInsert;
export type CaseHistoryRecord = typeof caseHistory.$inferSelect;
