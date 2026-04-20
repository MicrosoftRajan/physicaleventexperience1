export type CrowdLevel = "low" | "medium" | "high" | "unknown";
export type ZoneType = "gate" | "food" | "washroom" | "seating" | "concourse";

export type ZoneDefinition = {
  id: string;
  name: string;
  type: ZoneType;
  guidance: string;
  overlay: {
    leftPct: number;
    topPct: number;
    widthPct: number;
    heightPct: number;
  };
};

export type ZoneState = {
  crowdLevel: CrowdLevel;
  waitTimeMin: number | null;
  updatedAtMs: number;
};

export type ZoneLive = ZoneDefinition &
  ZoneState & {
    isStale: boolean;
  };

export const STALE_AFTER_MS = 10 * 60 * 1000;

export const ZONES: ZoneDefinition[] = [
  {
    id: "gate-a",
    name: "Gate A",
    type: "gate",
    guidance: "Gate A → main road side → near Block 1",
    overlay: { leftPct: 8, topPct: 10, widthPct: 18, heightPct: 14 },
  },
  {
    id: "gate-b",
    name: "Gate B",
    type: "gate",
    guidance: "Gate B → left of parking → near Block 3",
    overlay: { leftPct: 40, topPct: 6, widthPct: 20, heightPct: 14 },
  },
  {
    id: "gate-c",
    name: "Gate C",
    type: "gate",
    guidance: "Gate C → bus drop-off side → near Block 5",
    overlay: { leftPct: 72, topPct: 12, widthPct: 18, heightPct: 14 },
  },
  {
    id: "food-a",
    name: "Food Court A",
    type: "food",
    guidance: "Food Court A → lower concourse → near Section 101",
    overlay: { leftPct: 16, topPct: 44, widthPct: 22, heightPct: 18 },
  },
  {
    id: "food-b",
    name: "Food Court B",
    type: "food",
    guidance: "Food Court B → mid concourse → behind Section 112",
    overlay: { leftPct: 42, topPct: 46, widthPct: 18, heightPct: 16 },
  },
  {
    id: "food-c",
    name: "Food Court C",
    type: "food",
    guidance: "Food Court C → upper concourse → near Section 125",
    overlay: { leftPct: 68, topPct: 44, widthPct: 20, heightPct: 18 },
  },
  {
    id: "wash-a",
    name: "Washroom A",
    type: "washroom",
    guidance: "Washroom A → next to Food Court A",
    overlay: { leftPct: 12, topPct: 70, widthPct: 18, heightPct: 14 },
  },
  {
    id: "wash-b",
    name: "Washroom B",
    type: "washroom",
    guidance: "Washroom B → central concourse",
    overlay: { leftPct: 42, topPct: 70, widthPct: 16, heightPct: 14 },
  },
  {
    id: "wash-c",
    name: "Washroom C",
    type: "washroom",
    guidance: "Washroom C → near Gate C concourse",
    overlay: { leftPct: 70, topPct: 70, widthPct: 18, heightPct: 14 },
  },
];

export const DEFAULT_ZONE_STATE: ZoneState = {
  crowdLevel: "unknown",
  waitTimeMin: null,
  updatedAtMs: 0,
};

export function crowdToColor(crowdLevel: CrowdLevel, mode: "color" | "mono" = "color") {
  if (mode === "mono") {
    switch (crowdLevel) {
      case "low":
        return { bg: "bg-black/10 dark:bg-white/10", ring: "ring-black/20 dark:ring-white/20" };
      case "medium":
        return { bg: "bg-black/18 dark:bg-white/16", ring: "ring-black/28 dark:ring-white/26" };
      case "high":
        return { bg: "bg-black/26 dark:bg-white/22", ring: "ring-black/36 dark:ring-white/34" };
      default:
        return { bg: "bg-zinc-500/10", ring: "ring-zinc-500/20" };
    }
  }

  switch (crowdLevel) {
    case "low":
      return { bg: "bg-emerald-500/25", ring: "ring-emerald-500/40" };
    case "medium":
      return { bg: "bg-amber-500/25", ring: "ring-amber-500/40" };
    case "high":
      return { bg: "bg-rose-500/25", ring: "ring-rose-500/40" };
    default:
      return { bg: "bg-zinc-500/15", ring: "ring-zinc-500/25" };
  }
}

