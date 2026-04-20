"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";

import type { ZoneLive } from "@/lib/zones";
import { getFirebaseDb } from "@/lib/firebaseClient";

type ZonesPayload = { nowMs: number; zones: ZoneLive[] };

export function useZones(input: number | { pollMs?: number; stadiumId?: string } = 1000) {
  const pollMs = typeof input === "number" ? input : (input.pollMs ?? 1000);
  const stadiumId = typeof input === "number" ? undefined : input.stadiumId;

  const [data, setData] = useState<ZonesPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inflight = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const db = getFirebaseDb();
    if (db) {
      // Real-time mode (preferred): listen to Firestore updates instantly.
      // Server still provides the authoritative merged response shape via /api/zones,
      // but for "real-data" we can re-fetch on any Firestore change.
      const unsub = onSnapshot(
        stadiumId
          ? collection(db, "stadiums", stadiumId, "zones")
          : collection(db, "zones"),
        async () => {
          try {
            const url = stadiumId ? `/api/zones?stadiumId=${encodeURIComponent(stadiumId)}` : "/api/zones";
            const res = await fetch(url, { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = (await res.json()) as ZonesPayload;
            if (!cancelled) {
              setData(json);
              setError(null);
            }
          } catch (e) {
            if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
          }
        },
        (e) => {
          if (!cancelled) setError(e.message);
        },
      );

      // Also do an immediate fetch so UI isn't blank.
      void (async () => {
        try {
          const url = stadiumId ? `/api/zones?stadiumId=${encodeURIComponent(stadiumId)}` : "/api/zones";
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const json = (await res.json()) as ZonesPayload;
          if (!cancelled) {
            setData(json);
            setError(null);
          }
        } catch (e) {
          if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
        }
      })();

      return () => {
        cancelled = true;
        unsub();
      };
    }

    async function tick() {
      if (inflight.current) return;
      inflight.current = true;
      try {
        const url = stadiumId ? `/api/zones?stadiumId=${encodeURIComponent(stadiumId)}` : "/api/zones";
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as ZonesPayload;
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        inflight.current = false;
      }
    }

    void tick();
    const id = setInterval(() => void tick(), pollMs);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [pollMs, stadiumId]);

  const zonesById = useMemo(() => {
    const m = new Map<string, ZoneLive>();
    for (const z of data?.zones ?? []) m.set(z.id, z);
    return m;
  }, [data]);

  return { data, zonesById, error, loading: !data && !error };
}

