import { CATEGORY_MAP, NEIGHBORHOOD_MAP } from "./constants";
import type {
  FootfallLevel,
  PriorityBreakdown,
  PriorityFactor,
  PriorityLevel,
  SeverityLevel,
} from "./types";

interface HazardSignal {
  term: string;
  label: string;
  weight: number;
}

const HAZARD_SIGNALS: HazardSignal[] = [
  { term: "school", label: "school zone", weight: 3 },
  { term: "hospital", label: "hospital access", weight: 3 },
  { term: "children", label: "children nearby", weight: 3 },
  { term: "child", label: "children nearby", weight: 3 },
  { term: "accident", label: "accident risk", weight: 3 },
  { term: "injured", label: "injury hazard", weight: 4 },
  { term: "electric", label: "electrical hazard", weight: 3 },
  { term: "wire", label: "exposed wiring", weight: 3 },
  { term: "uncovered", label: "uncovered opening", weight: 2 },
  { term: "deep", label: "deep hazard", weight: 2 },
  { term: "brt", label: "BRT corridor", weight: 2 },
  { term: "mosque", label: "mosque access", weight: 2 },
  { term: "masjid", label: "mosque access", weight: 2 },
  { term: "flood", label: "flooding risk", weight: 2 },
  { term: "sewage", label: "sewage contamination", weight: 2 },
  { term: "bazaar", label: "busy bazaar", weight: 2 },
  { term: "market", label: "commercial market", weight: 1 },
  { term: "ambulance", label: "emergency route", weight: 3 },
  { term: "pedestrian", label: "pedestrian lane", weight: 2 },
  { term: "collapse", label: "structural collapse", weight: 3 },
  { term: "sinkhole", label: "sinkhole hazard", weight: 3 },
  { term: "elderly", label: "vulnerable pedestrians", weight: 2 },
  { term: "night", label: "low-visibility hazard", weight: 1 },
  { term: "dark", label: "low-visibility hazard", weight: 1 },
];

const SEVERITY_WEIGHTS: Record<SeverityLevel, number> = {
  CRITICAL: 24,
  HIGH: 18,
  MEDIUM: 11,
  LOW: 5,
};

const FOOTFALL_WEIGHTS: Record<FootfallLevel, number> = {
  HIGH: 10,
  MEDIUM: 6,
  LOW: 3,
};

export interface PriorityInput {
  category: string;
  severity: string;
  neighborhood: string;
  title?: string;
  description: string;
  landmark?: string | null;
  footfallLevel?: string;
  similarCount?: number;
  createdAt?: Date | string;
  resolvedAt?: Date | string | null;
  now?: Date;
}

export interface PriorityResult {
  score: number;
  level: PriorityLevel;
  reason: string;
  breakdown: PriorityBreakdown;
}

export function scoreToPriorityLevel(score: number): PriorityLevel {
  if (score >= 78) return "CRITICAL";
  if (score >= 58) return "HIGH";
  if (score >= 38) return "MEDIUM";
  return "LOW";
}

export function calculatePriority(input: PriorityInput): PriorityResult {
  const categoryMeta = CATEGORY_MAP.get(input.category);
  const neighborhoodMeta = NEIGHBORHOOD_MAP.get(input.neighborhood);

  // 1. Category base weight (0–24)
  const categoryPoints = categoryMeta ? categoryMeta.baseWeight : 11;
  const intrinsicSafety = categoryMeta ? categoryMeta.intrinsicSafety : 4;

  // 2. Safety & hazard signal detection (0–20: up to 12 intrinsic + up to 8 keyword signals)
  const textToScan = `${input.title ?? ""} ${input.description} ${input.landmark ?? ""}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ");

  const matchedLabels = new Set<string>();
  let keywordBonus = 0;

  for (const signal of HAZARD_SIGNALS) {
    const regex = new RegExp(`\\b${signal.term}[a-z]*\\b`, "i");
    if (regex.test(textToScan) && !matchedLabels.has(signal.label)) {
      matchedLabels.add(signal.label);
      keywordBonus += signal.weight;
    }
  }

  const hazardKeywords = Array.from(matchedLabels).slice(0, 5);
  const cappedKeywordBonus = Math.min(8, keywordBonus);
  const safetyRiskPoints = Math.min(20, intrinsicSafety + cappedKeywordBonus);

  // 3. Reported severity weight (0–24)
  const normalizedSeverity = (
    input.severity in SEVERITY_WEIGHTS ? input.severity : "MEDIUM"
  ) as SeverityLevel;
  const severityPoints = SEVERITY_WEIGHTS[normalizedSeverity];

  // 4. Area footfall exposure (0–10)
  const rawFootfall =
    input.footfallLevel && input.footfallLevel in FOOTFALL_WEIGHTS
      ? (input.footfallLevel as FootfallLevel)
      : (neighborhoodMeta?.defaultFootfall ?? "MEDIUM");
  const footfallPoints = FOOTFALL_WEIGHTS[rawFootfall];

  // 5. Similar nearby report cluster boost (0–12)
  const similarCount = Math.max(0, Math.floor(input.similarCount ?? 0));
  let clusterPoints = 0;
  if (similarCount >= 4) clusterPoints = 12;
  else if (similarCount === 3) clusterPoints = 10;
  else if (similarCount === 2) clusterPoints = 7;
  else if (similarCount === 1) clusterPoints = 4;

  // 6. Unresolved aging urgency (0–10)
  const refNow = input.now ?? new Date();
  const created = input.createdAt ? new Date(input.createdAt) : refNow;
  const endRef = input.resolvedAt ? new Date(input.resolvedAt) : refNow;
  const diffMs = Math.max(0, endRef.getTime() - created.getTime());
  const hoursOpen = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;

  let agingPoints = 0;
  if (hoursOpen >= 168) agingPoints = 10; // 7+ days
  else if (hoursOpen >= 72) agingPoints = 7; // 3–7 days
  else if (hoursOpen >= 24) agingPoints = 4; // 1–3 days
  else if (hoursOpen >= 12) agingPoints = 2; // 12–24 hours

  const rawTotal =
    categoryPoints +
    safetyRiskPoints +
    severityPoints +
    footfallPoints +
    clusterPoints +
    agingPoints;

  const totalScore = Math.max(0, Math.min(100, Math.round(rawTotal)));
  const level = scoreToPriorityLevel(totalScore);

  const factors: PriorityFactor[] = [
    {
      key: "category",
      label: "Issue Category Weight",
      points: categoryPoints,
      maxPoints: 24,
      detail: `${input.category} — ${categoryMeta?.riskDescription ?? "General civic infrastructure impact"}.`,
    },
    {
      key: "safety",
      label: "Public Safety Risk",
      points: safetyRiskPoints,
      maxPoints: 20,
      detail:
        hazardKeywords.length > 0
          ? `Base risk (${intrinsicSafety}) + detected context signals (${hazardKeywords.join(", ")}).`
          : `Intrinsic category safety exposure (${intrinsicSafety}/12); no acute keyword multipliers detected.`,
    },
    {
      key: "severity",
      label: "Citizen Severity Rating",
      points: severityPoints,
      maxPoints: 24,
      detail: `Reported as ${normalizedSeverity} severity during intake assessment.`,
    },
    {
      key: "footfall",
      label: "Neighborhood Footfall",
      points: footfallPoints,
      maxPoints: 10,
      detail: `${rawFootfall} pedestrian & traffic density profile for ${input.neighborhood}.`,
    },
    {
      key: "cluster",
      label: "Similar Report Cluster",
      points: clusterPoints,
      maxPoints: 12,
      detail:
        similarCount > 0
          ? `${similarCount} similar ${similarCount === 1 ? "report" : "reports"} detected in ${input.neighborhood}, amplifying dispatch urgency.`
          : "No overlapping reports detected in this neighborhood yet.",
    },
    {
      key: "aging",
      label: "Time Since Reporting",
      points: agingPoints,
      maxPoints: 10,
      detail:
        hoursOpen < 1
          ? "Newly submitted report (< 1 hour elapsed)."
          : `${hoursOpen >= 24 ? `${Math.round(hoursOpen / 24)} day(s)` : `${Math.round(hoursOpen)} hour(s)`} elapsed ${input.resolvedAt ? "before resolution" : "without closure"}.`,
    },
  ];

  // Build concise, transparent explanation string
  const catShort = (categoryMeta?.shortLabel ?? input.category).toLowerCase();
  const footfallText =
    rawFootfall === "HIGH"
      ? "high-footfall"
      : rawFootfall === "MEDIUM"
        ? "moderate-footfall"
        : "residential";

  const qualifiers: string[] = [];
  qualifiers.push(`${normalizedSeverity.toLowerCase()} reported severity`);
  if (hazardKeywords.length > 0) {
    qualifiers.push(`safety signals (${hazardKeywords.slice(0, 2).join(", ")})`);
  }
  if (similarCount > 0) {
    qualifiers.push(
      `${similarCount} similar nearby ${similarCount === 1 ? "report" : "reports"}`
    );
  }
  if (!input.resolvedAt && hoursOpen >= 72) {
    qualifiers.push(`open for ${Math.floor(hoursOpen / 24)} days`);
  }

  const reason = `${level} (${totalScore}/100): ${catShort.charAt(0).toUpperCase() + catShort.slice(1)} reported in ${footfallText} ${input.neighborhood} — ${qualifiers.join(", ")}.`;

  const breakdown: PriorityBreakdown = {
    totalScore,
    level,
    categoryPoints,
    safetyRiskPoints,
    severityPoints,
    footfallPoints,
    clusterPoints,
    agingPoints,
    similarCount,
    hoursOpen,
    hazardKeywords,
    factors,
  };

  return { score: totalScore, level, reason, breakdown };
}
