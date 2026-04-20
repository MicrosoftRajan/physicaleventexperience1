import type { ZoneLive } from "@/lib/zones";

export function zoneCenter(z: Pick<ZoneLive, "overlay">) {
  return {
    x: z.overlay.leftPct + z.overlay.widthPct / 2,
    y: z.overlay.topPct + z.overlay.heightPct / 2,
  };
}

export function overlayDistance(a: Pick<ZoneLive, "overlay">, b: Pick<ZoneLive, "overlay">) {
  const ca = zoneCenter(a);
  const cb = zoneCenter(b);
  const dx = ca.x - cb.x;
  const dy = ca.y - cb.y;
  return Math.sqrt(dx * dx + dy * dy);
}

