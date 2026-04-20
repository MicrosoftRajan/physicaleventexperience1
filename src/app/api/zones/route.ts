import { NextResponse } from "next/server";

import { getAllZoneStates } from "@/lib/zoneStore";
import { DEFAULT_ZONE_STATE, STALE_AFTER_MS, ZONES, type ZoneLive } from "@/lib/zones";
import { DEFAULT_STADIUM_ID } from "@/lib/stadiums";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const stadiumId = url.searchParams.get("stadiumId") ?? DEFAULT_STADIUM_ID;
  const states = await getAllZoneStates(stadiumId);
  const now = Date.now();

  const live: ZoneLive[] = ZONES.map((z) => {
    const state = states[z.id] ?? DEFAULT_ZONE_STATE;
    const isStale = state.updatedAtMs > 0 && now - state.updatedAtMs > STALE_AFTER_MS;

    if (!state.updatedAtMs) {
      return {
        ...z,
        ...DEFAULT_ZONE_STATE,
        isStale: true,
      };
    }

    if (isStale) {
      return {
        ...z,
        crowdLevel: "unknown",
        waitTimeMin: null,
        updatedAtMs: state.updatedAtMs,
        isStale: true,
      };
    }

    return { ...z, ...state, isStale: false };
  });

  return NextResponse.json(
    {
      nowMs: now,
      zones: live,
      stadiumId,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}

