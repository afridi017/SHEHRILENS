import { z } from "zod";
import {
  CATEGORY_NAMES,
  FOOTFALL_LEVELS,
  MUNICIPAL_DEPARTMENTS,
  NEIGHBORHOOD_NAMES,
  PRIORITY_LEVELS,
  REPORT_STATUSES,
  SEVERITY_LEVELS,
} from "./constants";

const safeImageUrlSchema = z
  .string()
  .trim()
  .max(255)
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/images/") ||
      val.startsWith("/api/uploads/"),
    { message: "Image path must reference a verified local upload or asset." }
  )
  .optional()
  .nullable();

export const createReportSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters.")
    .max(150, "Title cannot exceed 150 characters."),
  category: z.enum(CATEGORY_NAMES as [string, ...string[]]),
  description: z
    .string()
    .trim()
    .min(15, "Please provide at least 15 characters describing the issue.")
    .max(2500, "Description cannot exceed 2500 characters."),
  neighborhood: z.enum(NEIGHBORHOOD_NAMES as [string, ...string[]]),
  landmark: z.string().trim().max(150).optional().nullable(),
  footfallLevel: z
    .enum(FOOTFALL_LEVELS as [string, ...string[]])
    .optional(),
  severity: z.enum(SEVERITY_LEVELS as [string, ...string[]]),
  reporterName: z
    .string()
    .trim()
    .max(80)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : "Anonymous Citizen")),
  reporterContact: z
    .string()
    .trim()
    .max(80)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  imageUrl: safeImageUrlSchema,
  linkedDuplicateOf: z
    .string()
    .trim()
    .max(24)
    .regex(/^(|SL-PSH-[A-Z0-9]{3,10})$/, "Invalid tracking ID format.")
    .optional()
    .nullable(),
});

export const updateReportSchema = z.object({
  status: z.enum(REPORT_STATUSES as [string, ...string[]]).optional(),
  department: z
    .enum(["", ...MUNICIPAL_DEPARTMENTS] as [string, ...string[]])
    .optional()
    .nullable(),
  priorityLevel: z.enum(PRIORITY_LEVELS as [string, ...string[]]).optional(),
  recalculatePriority: z.boolean().optional(),
  priorityNote: z.string().trim().max(500).optional(),
  resolutionNotes: z.string().trim().max(2500).optional().nullable(),
  historyNote: z.string().trim().max(800).optional(),
  linkedDuplicateOf: z
    .string()
    .trim()
    .max(24)
    .regex(/^(|SL-PSH-[A-Z0-9]{3,10})$/, "Invalid tracking ID format.")
    .optional()
    .nullable(),
  actor: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .optional()
    .default("Command Officer"),
});

export const duplicateCheckSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(2500).optional().default(""),
  category: z.string().trim().min(1).max(64),
  neighborhood: z.string().trim().min(1).max(80),
  landmark: z.string().trim().max(160).optional().nullable(),
  excludeId: z.number().int().positive().optional(),
});

export const priorityPreviewSchema = z.object({
  title: z.string().trim().max(160).optional().default(""),
  description: z.string().trim().max(2500).optional().default(""),
  category: z.string().trim().min(1).max(64),
  neighborhood: z.string().trim().min(1).max(80),
  landmark: z.string().trim().max(160).optional().nullable(),
  footfallLevel: z.string().trim().max(16).optional(),
  severity: z.enum(SEVERITY_LEVELS as [string, ...string[]]).default("MEDIUM"),
});

export const demoActionSchema = z.object({
  action: z.enum(["reset", "seed", "clear"]).default("reset"),
});

/**
 * Prevents CSV / Spreadsheet Formula Injection (OWASP CWE-1236)
 * by neutralizing leading formula trigger characters.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let str = String(value).replace(/\r\n/g, " ").replace(/[\r\n]/g, " ");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}
