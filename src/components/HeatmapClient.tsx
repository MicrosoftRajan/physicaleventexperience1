"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";

import { useZones } from "@/lib/useZones";
import type { ZoneLive } from "@/lib/zones";
import { useUserLocation } from "@/lib/useUserLocation";
import { useUiMode } from "@/lib/useUiMode";

const LeafletHeatmap = dynamic(() => import("./LeafletHeatmap"), { ssr: false });

function zoneXY(z: ZoneLive) {
  // Stadium-shaped coordinates in a 0..100 box (matches overlay % system).
  const x = z.overlay.leftPct + z.overlay.widthPct / 2;
  const y = z.overlay.topPct + z.overlay.heightPct / 2;
  return { x, y };
}

function zoneIntensity(z: ZoneLive) {
  // 0..1 intensity, derived from crowd + wait time.
  const crowdBase =
    z.crowdLevel === "high"
      ? 0.95
      : z.crowdLevel === "medium"
        ? 0.6
        : z.crowdLevel === "low"
          ? 0.2
          : 0.1;
  const wait = z.waitTimeMin ?? 0;
  const waitBoost = Math.min(1, wait / 30) * 0.35;
  const stalePenalty = z.isStale ? -0.15 : 0;
  return Math.max(0.05, Math.min(1, crowdBase + waitBoost + stalePenalty));
}

export function HeatmapClient() {
  const { mode } = useUiMode();
  // Heatmap should follow the user's selected stadium.
  const userLoc = useUserLocation();
  const stadiumId = userLoc.loc?.stadiumId;
  const { data, error, loading } = useZones(stadiumId ? { pollMs: 1000, stadiumId } : 1000);
  const zones = useMemo(() => data?.zones ?? [], [data]);

  const points = useMemo(() => {
    return zones.map((z) => {
      const { x, y } = zoneXY(z);
      // Leaflet expects [lat, lng]; in CRS.Simple we use [y, x].
      return [y, x, zoneIntensity(z)] as [number, number, number];
    });
  }, [zones]);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-3xl bg-zinc-200/60 dark:bg-zinc-800/60" />;
  }

  return (
    <div className="space-y-3">
      <div className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="text-sm font-medium">Heatmap (real Leaflet layer)</div>
        <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          Intensity updates every second from your live zone data.
        </div>
        {error ? (
          <div className="mt-2 text-xs text-rose-600 dark:text-rose-300">Live data error: {error}</div>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <LeafletHeatmap points={points} mode={mode} />
      </div>
    </div>
  );
}

