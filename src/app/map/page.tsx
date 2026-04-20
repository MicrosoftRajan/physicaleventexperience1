import { Suspense } from "react";

import { AppShell } from "@/components/AppShell";
import { LiveMapClient } from "@/components/LiveMapClient";

export default function Page() {
  return (
    <AppShell title="Live map">
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-3xl bg-zinc-200/60 dark:bg-zinc-800/60" />
        }
      >
        <LiveMapClient />
      </Suspense>
    </AppShell>
  );
}

