"use client";

import { useMemo, useSyncExternalStore } from "react";

const KEY = "crowdflow:userLocation";

export type UserLocation = {
  stadiumId: string;
  stadiumLabel: string;
  zoneId: string;
  label: string;
  updatedAtMs: number;
};

function safeParse(json: string | null): UserLocation | null {
  if (!json) return null;
  try {
    const v = JSON.parse(json) as Partial<UserLocation>;
    if (!v || typeof v !== "object") return null;
    // Back-compat: older entries didn't store stadium fields.
    const stadiumId = typeof v.stadiumId === "string" ? v.stadiumId : "narendra-modi-ahmedabad";
    const stadiumLabel = typeof v.stadiumLabel === "string" ? v.stadiumLabel : "Narendra Modi Stadium — Ahmedabad, Gujarat";
    if (typeof v.zoneId !== "string" || typeof v.label !== "string") return null;
    if (typeof v.updatedAtMs !== "number") return null;
    return { stadiumId, stadiumLabel, zoneId: v.zoneId, label: v.label, updatedAtMs: v.updatedAtMs };
  } catch {
    return null;
  }
}

type Cache = { raw: string | null | undefined; parsed: UserLocation | null };

// HMR-safe cache (Turbopack/fast-refresh can re-evaluate modules).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const g = globalThis as any;
const cache: Cache = (g.__crowdflowUserLocationCache ??= { raw: undefined, parsed: null });

function getSnapshot(): UserLocation | null {
  const raw = localStorage.getItem(KEY);
  if (raw === cache.raw) return cache.parsed;
  cache.raw = raw;
  cache.parsed = safeParse(raw);
  return cache.parsed;
}

export function useUserLocation() {
  const loc = useSyncExternalStore(
    (onStoreChange) => {
      // localStorage changes only fire across tabs/windows; we also dispatch a custom event
      // for same-tab updates.
      function onStorage(e: StorageEvent) {
        if (e.key === KEY) onStoreChange();
      }
      function onLocal() {
        onStoreChange();
      }
      window.addEventListener("storage", onStorage);
      window.addEventListener("crowdflow:userLocation", onLocal);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("crowdflow:userLocation", onLocal);
      };
    },
    () => getSnapshot(),
    () => null,
  );

  // "ready" means we're on the client. Hydration uses the server snapshot (null),
  // then updates to the client snapshot automatically without mismatches.
  const ready = true;

  const api = useMemo(() => {
    return {
      loc,
      ready,
      set(input: { stadiumId: string; stadiumLabel: string; zoneId: string; label: string }) {
        const next: UserLocation = {
          stadiumId: input.stadiumId,
          stadiumLabel: input.stadiumLabel,
          zoneId: input.zoneId,
          label: input.label,
          updatedAtMs: Date.now(),
        };
        const raw = JSON.stringify(next);
        localStorage.setItem(KEY, raw);
        cache.raw = raw;
        cache.parsed = next;
        window.dispatchEvent(new Event("crowdflow:userLocation"));
      },
      clear() {
        localStorage.removeItem(KEY);
        cache.raw = null;
        cache.parsed = null;
        window.dispatchEvent(new Event("crowdflow:userLocation"));
      },
    };
  }, [loc, ready]);

  return api;
}

