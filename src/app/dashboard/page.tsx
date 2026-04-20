import Link from "next/link";

import { AppShell } from "@/components/AppShell";
import { DashboardClient } from "@/components/DashboardClient";

export default function Page() {
  return (
    <AppShell title="Dashboard">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="page-heading">Quick insights</h2>
          <p className="page-subheading">Updated every second from staff &amp; vendor inputs.</p>
        </div>
        <Link
          href="/map"
          className="rounded-full bg-[#0a0a0a] px-4 py-2 text-sm font-semibold text-white
                     hover:bg-zinc-800 transition-all duration-150 shadow-md hover:shadow-lg
                     hover:-translate-y-0.5"
        >
          Open map →
        </Link>
      </div>

      <DashboardClient />
    </AppShell>
  );
}
