import { AppShell } from "@/components/AppShell";
import { WhereClient } from "@/components/WhereClient";

export default function Page() {
  return (
    <AppShell title="Your location">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Where are you right now?</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          Pick your current area and we’ll personalize the fastest route + shortest queues near you.
        </p>
      </div>

      <div className="mt-5">
        <WhereClient />
      </div>
    </AppShell>
  );
}

