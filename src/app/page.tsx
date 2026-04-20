import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

import { AppShell } from "@/components/AppShell";

export default async function Home() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <AppShell>
      <div className="flex flex-1 flex-col justify-center py-10 animate-fade-in-up">
        <div className="landing-card">
          <p className="landing-tag">
            <span>⚡</span>
            Smart Stadium Assistant
          </p>
          <h1 className="landing-title">CrowdFlow&nbsp;Lite</h1>
          <p className="landing-desc">
            Decision-first crowd visibility — pick the best entry gate, find
            the shortest queues, and avoid crowded zones. Updated every second.
          </p>

          <div className="landing-actions">
            <Link href="/sign-in" className="btn-primary">Sign in →</Link>
            <Link href="/sign-up" className="btn-ghost">Create account</Link>
          </div>

          <div className="landing-features">
            <div className="feature-item">
              <div className="feature-icon">🚪</div>
              <div className="feature-title">Best entry gate</div>
              <div className="feature-desc">Fastest way in, right now</div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">⏱️</div>
              <div className="feature-title">Shortest queue</div>
              <div className="feature-desc">Food &amp; washrooms</div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🔴</div>
              <div className="feature-title">Avoid zones</div>
              <div className="feature-desc">Crowded areas flagged live</div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
