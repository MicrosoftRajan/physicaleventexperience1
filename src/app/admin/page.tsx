import { AppShell } from "@/components/AppShell";
import { AdminClient } from "@/components/AdminClient";

export default function Page() {
  return (
    <AppShell title="Admin">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Staff updates</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
          Two taps: pick a zone, set crowd + wait, publish instantly.
        </p>
      </div>

      <div className="mt-5">
        <AdminClient />
      </div>
    </AppShell>
  );
}

