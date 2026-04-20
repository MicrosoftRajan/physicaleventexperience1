"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo } from "react";

import { useZones } from "@/lib/useZones";
import type { ZoneLive } from "@/lib/zones";

const Stadium3D = dynamic(() => import("./Stadium3D"), { ssr: false });

function intensity(z: ZoneLive) {
  if (z.isStale || z.crowdLevel === "unknown") return 0.15;
  const crowd = z.crowdLevel === "high" ? 1 : z.crowdLevel === "medium" ? 0.65 : 0.35;
  const wait = z.waitTimeMin ?? 0;
  const waitBoost = Math.min(1, wait / 30) * 0.6;
  return Math.max(0.05, Math.min(1, crowd * 0.7 + waitBoost));
}

export function Map3DClient() {
  const { data, loading, error } = useZones(1000);
  const zones = useMemo(() => data?.zones ?? [], [data]);

  const towers = useMemo(() => {
    return zones.map((z) => {
      const cx = z.overlay.leftPct + z.overlay.widthPct / 2;
      const cy = z.overlay.topPct + z.overlay.heightPct / 2;
      return {
        id: z.id,
        name: z.name,
        type: z.type,
        x: (cx - 50) / 50,
        y: (cy - 50) / 50,
        w: z.overlay.widthPct / 100,
        h: z.overlay.heightPct / 100,
        i: intensity(z),
        crowdLevel: z.crowdLevel,
        waitTimeMin: z.waitTimeMin,
      };
    });
  }, [zones]);

  if (loading) {
    return <div className="h-72 animate-pulse rounded-3xl bg-zinc-200/60 dark:bg-zinc-800/60" />;
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          href="/map"
          className="inline-flex flex-1 items-center justify-center rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
        >
          Back to 2D zones map
        </Link>
        <Link
          href="/heatmap"
          className="inline-flex flex-1 items-center justify-center rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
        >
          Heatmap view
        </Link>
      </div>

      {error ? (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-100">
          Live data error: {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <Stadium3D towers={towers} />
      </div>
    </div>
  );
}

