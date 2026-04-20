import { Suspense } from "react";

import { AppShell } from "@/components/AppShell";
import { Map3DClient } from "@/components/Map3DClient";

export default function Page() {
  return (
    <AppShell title="3D map">
      <div className="mb-3">
        <h2 className="text-xl font-semibold tracking-tight">3D traffic view</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          Drag to rotate, scroll/pinch to zoom. Taller + redder = heavier traffic.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-3xl bg-zinc-200/60 dark:bg-zinc-800/60" />
        }
      >
        <Map3DClient />
      </Suspense>
    </AppShell>
  );
}

