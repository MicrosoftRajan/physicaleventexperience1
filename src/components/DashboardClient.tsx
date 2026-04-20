"use client";

import Link from "next/link";
import { AlertTriangle, MapPin, Timer } from "lucide-react";
import { motion } from "framer-motion";

import { useZones } from "@/lib/useZones";
import type { ZoneLive } from "@/lib/zones";
import { useUserLocation } from "@/lib/useUserLocation";
import { recommendBest } from "@/lib/recommendations";
import { StatusCard, type StatusTone } from "@/components/StatusCard";
import { useUiMode } from "@/lib/useUiMode";

function statusDot(level: ZoneLive["crowdLevel"], mode: "color" | "mono") {
  if (mode === "mono") {
    switch (level) {
      case "low":
        return <span className="inline-block h-2 w-2 rounded-full bg-zinc-600 dark:bg-zinc-300" />;
      case "medium":
        return <span className="inline-block h-2 w-2 rounded-full bg-zinc-800 dark:bg-zinc-200" />;
      case "high":
        return <span className="inline-block h-2 w-2 rounded-full bg-black dark:bg-white" />;
      default:
        return <span className="inline-block h-2 w-2 rounded-full bg-zinc-400" />;
    }
  }

  switch (level) {
    case "low":
      return <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />;
    case "medium":
      return <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />;
    case "high":
      return <span className="inline-block h-2 w-2 rounded-full bg-rose-500" />;
    default:
      return <span className="inline-block h-2 w-2 rounded-full bg-zinc-400" />;
  }
}

function crowdTone(level: ZoneLive["crowdLevel"] | null | undefined): StatusTone {
  switch (level) {
    case "low":
      return "green";
    case "medium":
      return "yellow";
    case "high":
      return "red";
    default:
      return "black";
  }
}

export function DashboardClient() {
  const { data, error, loading } = useZones(1000);
  const { mode } = useUiMode();
  const zones = data?.zones ?? [];
  const userLoc = useUserLocation();
  const near = userLoc.loc ? zones.find((z) => z.id === userLoc.loc?.zoneId) ?? null : null;

  const bestGate = recommendBest(zones, "gate", near, 1)[0]?.z ?? null;
  const bestFood = recommendBest(zones, "food", near, 1)[0]?.z ?? null;
  const avoid = zones.filter((z) => z.crowdLevel === "high" && !z.isStale).slice(0, 3);

  if (loading) {
    return (
      <div className="grid gap-3">
        <div className="h-24 animate-pulse rounded-3xl bg-[#111]" />
        <div className="h-24 animate-pulse rounded-3xl bg-[#111]" />
        <div className="h-24 animate-pulse rounded-3xl bg-[#111]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-500/20 bg-[#0a0a0a] p-4 text-sm text-rose-400">
        Failed to load live zones: {error}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid gap-3"
    >
      {!userLoc.loc ? (
        <Link
          href="/where"
          className="rounded-3xl border border-white/[0.07] bg-[#0a0a0a] p-4 text-sm text-white/70 block
                     shadow-[0_4px_24px_rgba(0,0,0,0.14)] transition-all hover:-translate-y-0.5
                     hover:shadow-[0_8px_32px_rgba(0,0,0,0.20)] hover:border-white/[0.14]"
        >
          <span className="font-semibold text-white">Set your current location</span>
          {" "} to get &ldquo;near you&rdquo; suggestions.
          <span className="ml-2 text-white/50 underline">Choose location</span>
        </Link>
      ) : (
        <div className="rounded-3xl border border-white/[0.07] bg-[#0a0a0a] p-4 text-sm text-white/50
                       shadow-[0_4px_24px_rgba(0,0,0,0.12)]">
          <span>You are near:</span>{" "}
          <span className="font-semibold text-white">{userLoc.loc.label}</span>{" "}
          <Link href="/where" className="ml-2 text-white/40 underline hover:text-white/70">
            change
          </Link>
        </div>
      )}

      <StatusCard
        tone={crowdTone(bestGate?.crowdLevel)}
        icon={<MapPin className="h-5 w-5" />}
        label="Best Entry Gate"
        primary={
          bestGate ? (
            <span className="inline-flex items-center gap-2">
              {statusDot(bestGate.crowdLevel, mode)}
              <span className="font-semibold">{bestGate.name}</span>
            </span>
          ) : (
            <span className="font-semibold">Unknown</span>
          )
        }
        secondary={
          bestGate && bestGate.waitTimeMin !== null ? `${bestGate.waitTimeMin} min` : "Awaiting update"
        }
        href={bestGate ? `/map?zone=${encodeURIComponent(bestGate.id)}` : "/map"}
      />

      <StatusCard
        tone={crowdTone(bestFood?.crowdLevel)}
        icon={<Timer className="h-5 w-5" />}
        label="Fastest Food Zone"
        primary={
          bestFood ? (
            <span className="inline-flex items-center gap-2">
              {statusDot(bestFood.crowdLevel, mode)}
              <span className="font-semibold">{bestFood.name}</span>
            </span>
          ) : (
            <span className="font-semibold">Unknown</span>
          )
        }
        secondary={
          bestFood && bestFood.waitTimeMin !== null ? `${bestFood.waitTimeMin} min wait` : "Awaiting update"
        }
        href={bestFood ? `/map?zone=${encodeURIComponent(bestFood.id)}` : "/map"}
      />

      <StatusCard
        tone={avoid.length ? "red" : "green"}
        icon={<AlertTriangle className="h-5 w-5" />}
        label="Avoid (Crowded)"
        primary={
          avoid.length ? (
            <span className="font-semibold">{avoid.map((z) => z.name).join(", ")}</span>
          ) : (
            <span className="font-semibold">None flagged</span>
          )
        }
        secondary={avoid.length ? "Use Map for alternatives" : "All clear (or unknown)"}
        href="/map"
      />
    </motion.div>
  );
}
