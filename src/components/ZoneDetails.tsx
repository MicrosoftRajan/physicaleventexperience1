"use client";

import Link from "next/link";
import { ArrowRight, Clock, Compass, RefreshCcw, Users } from "lucide-react";
import { useEffect, useState } from "react";

import type { ZoneLive } from "@/lib/zones";
import { useUiMode } from "@/lib/useUiMode";

function labelCrowd(level: ZoneLive["crowdLevel"], mode: "color" | "mono") {
  if (mode === "mono") {
    switch (level) {
      case "low":
        return { text: "Free", tone: "text-zinc-100" };
      case "medium":
        return { text: "Moderate", tone: "text-zinc-200" };
      case "high":
        return { text: "Crowded", tone: "text-white" };
      default:
        return { text: "Unknown", tone: "text-zinc-400" };
    }
  }
  switch (level) {
    case "low":
      return { text: "Free", tone: "text-emerald-600 dark:text-emerald-300" };
    case "medium":
      return { text: "Moderate", tone: "text-amber-600 dark:text-amber-300" };
    case "high":
      return { text: "Crowded", tone: "text-rose-600 dark:text-rose-300" };
    default:
      return { text: "Unknown", tone: "text-zinc-500 dark:text-zinc-400" };
  }
}

function fmtAge(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  return `${m}m ago`;
}

export function ZoneDetails(props: { zone: ZoneLive; allZones: ZoneLive[] }) {
  const { mode } = useUiMode();
  const z = props.zone;
  const crowd = labelCrowd(z.crowdLevel, mode);
  const now = useNow(1000);

  const alternatives = props.allZones
    .filter((x) => x.type === z.type && x.id !== z.id)
    .filter((x) => !x.isStale && x.waitTimeMin !== null)
    .sort((a, b) => (a.waitTimeMin ?? 9999) - (b.waitTimeMin ?? 9999));
  const bestAlt = alternatives[0] ?? null;
  const delta =
    bestAlt && z.waitTimeMin !== null ? z.waitTimeMin - (bestAlt.waitTimeMin ?? 0) : null;

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Metric
          icon={<Users className="h-4 w-4" />}
          label="Crowd"
          value={<span className={crowd.tone}>{crowd.text}</span>}
        />
        <Metric
          icon={<Clock className="h-4 w-4" />}
          label="Wait time"
          value={z.waitTimeMin === null ? "—" : `${z.waitTimeMin} min`}
        />
        <Metric
          icon={<RefreshCcw className="h-4 w-4" />}
          label="Updated"
          value={z.updatedAtMs ? fmtAge(now - z.updatedAtMs) : "—"}
        />
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Compass className="h-4 w-4" />
          Guidance
        </div>
        <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-200">{z.guidance}</p>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="text-sm font-medium">Suggestion</div>
        <div className="mt-2 text-sm text-zinc-700 dark:text-zinc-200">
          {bestAlt && delta !== null && delta > 0 ? (
            <div className="flex items-center justify-between gap-3">
              <div>
                Try <span className="font-semibold">{bestAlt.name}</span>{" "}
                <span className="text-zinc-500 dark:text-zinc-400">
                  ({delta} min faster)
                </span>
              </div>
              <Link
                href={`/map?zone=${encodeURIComponent(bestAlt.id)}`}
                className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                View <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div>Looks like the best option right now.</div>
          )}
        </div>
      </div>

      {z.isStale ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
          This zone hasn’t been updated in a while. Showing as <b>Unknown</b>.
        </div>
      ) : null}
    </div>
  );
}

function Metric(props: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {props.icon}
        {props.label}
      </div>
      <div className="mt-2 text-base font-semibold">{props.value}</div>
    </div>
  );
}

function useNow(tickMs: number) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), tickMs);
    return () => clearInterval(id);
  }, [tickMs]);

  return now;
}

