"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";

import { useZones } from "@/lib/useZones";
import { crowdToColor, type ZoneLive } from "@/lib/zones";
import { ZoneDetails } from "@/components/ZoneDetails";
import { useUserLocation } from "@/lib/useUserLocation";
import { zoneCenter } from "@/lib/zoneMath";
import { useUiMode } from "@/lib/useUiMode";

function setParam(current: URLSearchParams, key: string, value: string | null) {
  const next = new URLSearchParams(current.toString());
  if (value === null) next.delete(key);
  else next.set(key, value);
  return next;
}

export function LiveMapClient() {
  const router = useRouter();
  const params = useSearchParams();
  const { mode } = useUiMode();
  const userLoc = useUserLocation();
  const stadiumId = userLoc.loc?.stadiumId;

  const { data, zonesById, error } = useZones(stadiumId ? { pollMs: 1000, stadiumId } : 1000);

  const selectedId = params.get("zone");
  const selected = selectedId ? zonesById.get(selectedId) ?? null : null;

  const zones = data?.zones ?? [];
  const me = userLoc.loc ? zonesById.get(userLoc.loc.zoneId) ?? null : null;

  return (
    <div className="relative">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Stadium map</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            Tap any zone for wait time and guidance. Refreshes every second.
          </p>
        </div>
        {error ? (
          <span className="text-sm text-zinc-600 dark:text-zinc-300">Live data error</span>
        ) : null}
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="relative aspect-[3/2] w-full">
          <Image
            src="/stadium.svg"
            alt="Stadium layout"
            fill
            className="object-cover"
            priority
          />

          {zones.map((z) => (
            <ZoneOverlay
              key={z.id}
              zone={z}
              mode={mode}
              isSelected={z.id === selectedId}
              isMe={Boolean(me && me.id === z.id)}
              onClick={() => {
                const next = setParam(params, "zone", z.id);
                router.replace(`/map?${next.toString()}`);
              }}
            />
          ))}

          {me ? <YouAreHereBadge zone={me} /> : null}
        </div>
      </div>

      <AnimatePresence>
        {selected ? (
          <BottomSheet
            key={selected.id}
            open
            title={selected.name}
            onClose={() => {
              const next = setParam(params, "zone", null);
              router.replace(next.toString() ? `/map?${next.toString()}` : "/map");
            }}
          >
            <ZoneDetails zone={selected} allZones={zones} />
          </BottomSheet>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function ZoneOverlay(props: {
  zone: ZoneLive;
  mode: "color" | "mono";
  isSelected: boolean;
  isMe: boolean;
  onClick: () => void;
}) {
  const { bg, ring } = crowdToColor(props.zone.crowdLevel, props.mode);
  const pulse =
    props.zone.crowdLevel === "high"
      ? "animate-[pulse_1.2s_ease-in-out_infinite]"
      : props.zone.crowdLevel === "medium"
        ? "animate-[pulse_1.8s_ease-in-out_infinite]"
        : "";

  return (
    <motion.button
      type="button"
      onClick={props.onClick}
      className={clsx(
        "absolute rounded-2xl ring-1 transition will-change-transform",
        bg,
        ring,
        props.isSelected && "ring-2 ring-white/70",
        props.isMe && "ring-2 ring-zinc-900/70 dark:ring-white/70",
        pulse,
      )}
      style={{
        left: `${props.zone.overlay.leftPct}%`,
        top: `${props.zone.overlay.topPct}%`,
        width: `${props.zone.overlay.widthPct}%`,
        height: `${props.zone.overlay.heightPct}%`,
      }}
      aria-label={`Open ${props.zone.name}`}
      whileTap={{ scale: 0.98 }}
      whileHover={{ scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
    />
  );
}

function BottomSheet(props: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!props.open) return null;

  return (
    <div className="fixed inset-0 z-40">
      <motion.button
        type="button"
        className="absolute inset-0 bg-black/40"
        onClick={props.onClose}
        aria-label="Close"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-3xl rounded-t-3xl border border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Zone details
            </div>
            <div className="truncate text-lg font-semibold">{props.title}</div>
          </div>
          <button
            type="button"
            onClick={props.onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label="Close zone details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-3">{props.children}</div>
      </motion.div>
    </div>
  );
}

function YouAreHereBadge(props: { zone: ZoneLive }) {
  const c = zoneCenter(props.zone);
  const { mode } = useUiMode();
  return (
    <div
      className="absolute"
      style={{
        left: `${c.x}%`,
        top: `${c.y}%`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <div
        className={clsx(
          "pointer-events-none rounded-full px-3 py-1 text-xs font-semibold shadow-lg ring-2 ring-white/60",
          mode === "mono"
            ? "bg-black text-white dark:bg-white dark:text-black dark:ring-black/40"
            : "bg-blue-600/90 text-white dark:bg-blue-500/90",
        )}
      >
        You
      </div>
    </div>
  );
}

