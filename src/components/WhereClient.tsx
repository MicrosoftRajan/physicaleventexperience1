"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Compass, LocateFixed, X } from "lucide-react";

import { useZones } from "@/lib/useZones";
import { useUserLocation } from "@/lib/useUserLocation";
import { DEFAULT_STADIUM_ID, INDIA_STADIUMS, stadiumLabel } from "@/lib/stadiums";

export function WhereClient() {
  const { loc, ready, set, clear } = useUserLocation();

  const [stadiumId, setStadiumId] = useState<string>(loc?.stadiumId ?? DEFAULT_STADIUM_ID);
  const stadium = useMemo(
    () => INDIA_STADIUMS.find((s) => s.id === stadiumId) ?? INDIA_STADIUMS[0]!,
    [stadiumId],
  );

  const { data, loading, error } = useZones({ pollMs: 1000, stadiumId });
  const zones = useMemo(() => data?.zones ?? [], [data]);

  const [zoneId, setZoneId] = useState<string>(loc?.zoneId ?? "");
  const selected = useMemo(() => zones.find((z) => z.id === zoneId) ?? null, [zones, zoneId]);

  return (
    <div className="space-y-3">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-sm font-medium">
              <LocateFixed className="h-4 w-4" />
              Current location
            </div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              We don’t use GPS. This is a quick manual selection to keep things reliable inside stadiums.
            </div>
          </div>
          {ready && loc ? (
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <X className="h-4 w-4" />
              Clear
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Stadium
            <select
              value={stadiumId}
              onChange={(e) => {
                setStadiumId(e.target.value);
                setZoneId("");
              }}
              className="mt-1 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-800 dark:bg-black"
            >
              {INDIA_STADIUMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {stadiumLabel(s)}
                </option>
              ))}
            </select>
          </label>

          <label className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            Select zone
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-800 dark:bg-black"
              disabled={loading}
            >
              <option value="" disabled>
                Choose your current area…
              </option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="button"
              disabled={!selected}
              onClick={() => {
                if (!selected) return;
                set({
                  stadiumId,
                  stadiumLabel: stadiumLabel(stadium),
                  zoneId: selected.id,
                  label: selected.name,
                });
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
            >
              <Check className="h-4 w-4" />
              Save
            </button>
          </div>
        </div>

        {selected ? (
          <div className="mt-4 rounded-2xl bg-zinc-50 p-3 text-sm dark:bg-zinc-900">
            <div className="flex items-center gap-2 font-medium">
              <Compass className="h-4 w-4" />
              Guidance
            </div>
            <div className="mt-1 text-zinc-600 dark:text-zinc-300">{selected.guidance}</div>
          </div>
        ) : null}

        {error ? (
          <div className="mt-3 text-xs text-rose-600 dark:text-rose-300">Live data error: {error}</div>
        ) : null}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.04 }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <Link
          href="/dashboard"
          className="inline-flex flex-1 items-center justify-center rounded-full bg-zinc-900 px-5 py-3 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          Continue to dashboard
        </Link>
        <Link
          href="/map"
          className="inline-flex flex-1 items-center justify-center rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
        >
          Open live map
        </Link>
      </motion.div>
    </div>
  );
}

