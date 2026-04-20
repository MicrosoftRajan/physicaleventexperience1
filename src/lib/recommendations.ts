import type { CrowdLevel, ZoneLive, ZoneType } from "@/lib/zones";
import { overlayDistance } from "@/lib/zoneMath";

export type RecommendationWeights = {
  wait: number; // wait time (min)
  crowd: number; // crowd level
  distance: number; // distance on map (overlay %)
  staleness: number; // penalize stale/unknown
};

export const DEFAULT_WEIGHTS: RecommendationWeights = {
  wait: 1.0,
  crowd: 8.0,
  distance: 0.25,
  staleness: 10.0,
};

export function crowdPenalty(level: CrowdLevel) {
  switch (level) {
    case "low":
      return 0;
    case "medium":
      return 0.6;
    case "high":
      return 1.2;
    default:
      return 1.0;
  }
}

export function scoreZone(
  zone: ZoneLive,
  opts: { near: ZoneLive | null; weights?: Partial<RecommendationWeights> },
) {
  const w: RecommendationWeights = { ...DEFAULT_WEIGHTS, ...(opts.weights ?? {}) };

  // Normalize wait into a comparable range (0..1-ish)
  const waitMin = zone.waitTimeMin ?? 60;
  const waitNorm = Math.min(1.5, waitMin / 20);

  const crowdNorm = crowdPenalty(zone.crowdLevel); // ~0..1.2

  const dist = opts.near ? overlayDistance(zone, opts.near) : 0;
  const distNorm = Math.min(1.5, dist / 35); // 0..~1

  const staleNorm = zone.isStale || zone.crowdLevel === "unknown" ? 1 : 0;

  // Lower score is better
  const score =
    w.wait * waitNorm +
    w.crowd * crowdNorm +
    w.distance * distNorm +
    w.staleness * staleNorm;

  return { score, waitMin, waitNorm, crowdNorm, dist, distNorm, staleNorm };
}

export function recommendBest(
  zones: ZoneLive[],
  type: ZoneType,
  near: ZoneLive | null,
  topK = 1,
) {
  const ranked = zones
    .filter((z) => z.type === type)
    .map((z) => ({ z, ...scoreZone(z, { near }) }))
    .sort((a, b) => a.score - b.score);

  return ranked.slice(0, topK);
}

