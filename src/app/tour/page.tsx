import Link from "next/link";

import { AppShell } from "@/components/AppShell";

const steps = [
  {
    title: "1) Sign in",
    body: "Sign in to access live insights, map, heatmap, and location tools.",
    href: "/sign-in",
    cta: "Go to sign in",
  },
  {
    title: "2) Pick your stadium + location",
    body: "Open Location, choose your stadium in India, then pick the zone you’re currently near.",
    href: "/where",
    cta: "Set location",
  },
  {
    title: "3) Dashboard: quick recommendations",
    body: "See the best entry gate, fastest food zone, and crowded areas to avoid—updated live.",
    href: "/dashboard",
    cta: "Open dashboard",
  },
  {
    title: "4) Live Map: tap zones for guidance",
    body: "Tap any zone to open details (crowd, wait time, updated age, and suggestions).",
    href: "/map",
    cta: "Open live map",
  },
  {
    title: "5) Heatmap: stadium-shaped live intensity",
    body: "Heat updates as staff/admin publish changes. It overlays directly on the stadium layout.",
    href: "/heatmap",
    cta: "Open heatmap",
  },
  {
    title: "6) Admin: publish live updates (staff)",
    body: "Admins choose the stadium, then set crowd level + wait time. Updates reflect instantly for users in that stadium.",
    href: "/admin",
    cta: "Open admin",
  },
];

export default function Page() {
  return (
    <AppShell title="Tour">
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Step-by-step guide</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">How to use CrowdFlow</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          Follow these steps in order. Your live map + heatmap will automatically follow the stadium you selected in
          Location.
        </p>
      </div>

      <div className="mt-4 grid gap-3">
        {steps.map((s) => (
          <div
            key={s.title}
            className="rounded-3xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="text-sm font-semibold">{s.title}</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{s.body}</div>
            <div className="mt-3">
              <Link
                href={s.href}
                className="inline-flex items-center justify-center rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
              >
                {s.cta}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

