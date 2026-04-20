import Link from "next/link";

import { AppShell } from "@/components/AppShell";
import { HeatmapClient } from "@/components/HeatmapClient";

export default function Page() {
  return (
    <AppShell title="Heatmap">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Heatmap view</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
            This is an optional “real heatmap” rendering of the same zone data.
          </p>
        </div>
        <Link
          href="/map"
          className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:hover:bg-zinc-900"
        >
          Back to zones map
        </Link>
      </div>

      <div className="mt-5">
        <HeatmapClient />
      </div>
    </AppShell>
  );
}

