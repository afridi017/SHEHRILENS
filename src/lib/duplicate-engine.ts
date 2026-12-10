import { NEIGHBORHOOD_MAP } from "./constants";
import type { DuplicateMatch } from "./types";

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "are",
  "but",
  "not",
  "you",
  "all",
  "can",
  "had",
  "her",
  "was",
  "one",
  "our",
  "out",
  "has",
  "have",
  "been",
  "with",
  "this",
  "that",
  "from",
  "they",
  "will",
  "would",
  "there",
  "their",
  "what",
  "about",
  "which",
  "when",
  "make",
  "like",
  "time",
  "just",
  "know",
  "take",
  "into",
  "year",
  "your",
  "some",
  "could",
  "them",
  "see",
  "other",
  "than",
  "then",
  "now",
  "very",
  "also",
  "here",
  "near",
  "please",
  "urgent",
  "urgently",
  "fix",
  "issue",
  "problem",
  "report",
  "reported",
  "since",
  "last",
  "days",
  "day",
  "week",
  "weeks",
  "area",
  "causing",
  "residents",
  "citizens",
  "people",
  "peshawar",
  "main",
  "side",
  "hai",
  "aur",
  "mein",
  "par",
  "bahut",
  "yahan",
]);

function lightStem(token: string): string {
  if (token.length <= 4) return token;
  if (token.endsWith("ing") && token.length > 6) return token.slice(0, -3);
  if (token.endsWith("ies") && token.length > 5) return `${token.slice(0, -3)}y`;
  if (token.endsWith("ed") && token.length > 5) return token.slice(0, -2);
  if (token.endsWith("es") && token.length > 5) return token.slice(0, -2);
  if (token.endsWith("s") && !token.endsWith("ss") && token.length > 4) {
    return token.slice(0, -1);
  }
  return token;
}

export function tokenizeText(raw: string): string[] {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/-/g, " ");

  const parts = cleaned.split(/\s+/).filter(Boolean);
  const tokens: string[] = [];

  for (const part of parts) {
    if (part.length < 3 && !/^\d+$/.test(part)) continue;
    if (STOPWORDS.has(part)) continue;
    tokens.push(lightStem(part));
  }
  return tokens;
}

function buildBigrams(tokens: string[]): Set<string> {
  const bigrams = new Set<string>();
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.add(`${tokens[i]}_${tokens[i + 1]}`);
  }
  return bigrams;
}

function termFrequency(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const t of tokens) {
    counts.set(t, (counts.get(t) ?? 0) + 1);
  }
  const len = Math.max(1, tokens.length);
  for (const [k, v] of counts.entries()) {
    counts.set(k, v / len);
  }
  return counts;
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export interface DuplicateCandidate {
  id: number;
  trackingId: string;
  title: string;
  category: string;
  description: string;
  neighborhood: string;
  landmark: string | null;
  status: string;
  priorityLevel: string;
  priorityScore: number;
  isSimulated: boolean;
  createdAt: Date | string;
}

export interface DuplicateQuery {
  title?: string;
  description: string;
  category: string;
  neighborhood: string;
  landmark?: string | null;
  excludeId?: number;
  excludeTrackingId?: string;
  minSimilarity?: number;
  limit?: number;
}

export function findSimilarReports(
  query: DuplicateQuery,
  candidates: DuplicateCandidate[]
): DuplicateMatch[] {
  const minSim = query.minSimilarity ?? 38;
  const limit = query.limit ?? 5;

  const queryText = `${query.title ?? ""} ${query.description} ${query.landmark ?? ""}`.trim();
  const queryTokens = tokenizeText(queryText);
  if (queryTokens.length === 0) return [];

  const filtered = candidates.filter((c) => {
    if (query.excludeId !== undefined && c.id === query.excludeId) return false;
    if (query.excludeTrackingId && c.trackingId === query.excludeTrackingId) {
      return false;
    }
    return true;
  });

  if (filtered.length === 0) return [];

  // Pre-tokenize candidates and compute corpus IDF
  const docTokensList = filtered.map((c) =>
    tokenizeText(`${c.title} ${c.description} ${c.landmark ?? ""}`)
  );

  const df = new Map<string, number>();
  const totalDocs = docTokensList.length + 1;

  const queryUnique = new Set(queryTokens);
  for (const t of queryUnique) {
    df.set(t, (df.get(t) ?? 0) + 1);
  }
  for (const tokens of docTokensList) {
    const unique = new Set(tokens);
    for (const t of unique) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
  }

  const idf = (term: string) =>
    Math.log((totalDocs + 1) / ((df.get(term) ?? 0) + 1)) + 1;

  const queryTf = termFrequency(queryTokens);
  const queryVec = new Map<string, number>();
  let queryNormSq = 0;
  for (const [term, tf] of queryTf.entries()) {
    const w = tf * idf(term);
    queryVec.set(term, w);
    queryNormSq += w * w;
  }
  const queryNorm = Math.sqrt(queryNormSq);
  const queryBigrams = buildBigrams(queryTokens);
  const queryLandmarkTokens = new Set(tokenizeText(query.landmark ?? ""));
  const queryZone = NEIGHBORHOOD_MAP.get(query.neighborhood)?.zone;

  const matches: DuplicateMatch[] = [];

  for (let i = 0; i < filtered.length; i++) {
    const cand = filtered[i];
    const candTokens = docTokensList[i];
    if (candTokens.length === 0) continue;

    const sameNeighborhood =
      cand.neighborhood.toLowerCase() === query.neighborhood.toLowerCase();
    const sameCategory =
      cand.category.toLowerCase() === query.category.toLowerCase();
    const candZone = NEIGHBORHOOD_MAP.get(cand.neighborhood)?.zone;
    const sameZone = Boolean(queryZone && candZone && queryZone === candZone);

    // Only examine same neighborhood, or same zone when same category
    if (!sameNeighborhood && !(sameZone && sameCategory)) continue;

    const candUnique = new Set(candTokens);
    const candTf = termFrequency(candTokens);

    let dot = 0;
    let candNormSq = 0;
    const matchedKeywords: string[] = [];

    for (const [term, tf] of candTf.entries()) {
      const w = tf * idf(term);
      candNormSq += w * w;
      const qw = queryVec.get(term);
      if (qw !== undefined) {
        dot += qw * w;
        matchedKeywords.push(term);
      }
    }

    const candNorm = Math.sqrt(candNormSq);
    const cosine =
      queryNorm > 0 && candNorm > 0 ? dot / (queryNorm * candNorm) : 0;
    const jaccard = jaccardSimilarity(queryUnique, candUnique);
    const bigramSim = jaccardSimilarity(queryBigrams, buildBigrams(candTokens));

    let landmarkBonus = 0;
    if (queryLandmarkTokens.size > 0 && cand.landmark) {
      const candLandmarkTokens = new Set(tokenizeText(cand.landmark));
      const lmJaccard = jaccardSimilarity(queryLandmarkTokens, candLandmarkTokens);
      landmarkBonus = Math.min(0.14, lmJaccard * 0.18);
    }

    const rawTextSim = Math.min(
      1,
      cosine * 0.58 + jaccard * 0.27 + bigramSim * 0.15 + landmarkBonus
    );

    // Require genuine text overlap unless exact same area + category + meaningful keywords
    if (!sameNeighborhood && rawTextSim < 0.35) continue;
    if (sameNeighborhood && !sameCategory && rawTextSim < 0.22) continue;

    // Combine text similarity + spatial + category context
    const locationWeight = sameNeighborhood ? 0.24 : 0.08;
    const categoryWeight = sameCategory ? 0.16 : 0;

    // Scale combined score so weak empty matches don't trigger high duplicates
    const combined =
      rawTextSim < 0.08
        ? sameNeighborhood && sameCategory
          ? 0.28 + rawTextSim * 0.6
          : rawTextSim
        : rawTextSim * 0.68 + locationWeight + categoryWeight;

    const similarityPercent = Math.min(99, Math.max(0, Math.round(combined * 100)));
    const textSimilarityPercent = Math.min(
      100,
      Math.max(0, Math.round(rawTextSim * 100))
    );

    if (similarityPercent < minSim) continue;

    let confidenceLabel: DuplicateMatch["confidenceLabel"] = "AREA OVERLAP";
    let suggestedAction =
      "Monitor alongside existing neighborhood ticket; keep as an independent record.";

    if (similarityPercent >= 74) {
      confidenceLabel = "HIGH MATCH";
      suggestedAction =
        cand.status === "RESOLVED"
          ? "Possible recurring incident — inspect prior resolved work before dispatching crew."
          : "Likely duplicate — link as related case for unified department dispatch (do not auto-delete).";
    } else if (similarityPercent >= 54) {
      confidenceLabel = "MODERATE MATCH";
      suggestedAction =
        "Possible related issue in same area — verify exact street landmark and update cluster priority.";
    }

    matches.push({
      reportId: cand.id,
      trackingId: cand.trackingId,
      title: cand.title,
      category: cand.category,
      neighborhood: cand.neighborhood,
      landmark: cand.landmark,
      status: cand.status,
      priorityLevel: cand.priorityLevel,
      priorityScore: cand.priorityScore,
      isSimulated: cand.isSimulated,
      createdAt:
        cand.createdAt instanceof Date
          ? cand.createdAt.toISOString()
          : cand.createdAt,
      similarityPercent,
      textSimilarityPercent,
      sameNeighborhood,
      sameCategory,
      matchedKeywords: matchedKeywords.slice(0, 6),
      suggestedAction,
      confidenceLabel,
    });
  }

  matches.sort((a, b) => b.similarityPercent - a.similarityPercent);
  return matches.slice(0, limit);
}
