"use client";

import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Activity } from "lucide-react";

import { MacDock } from "@/components/MacDock";

export function AppShell(props: { title?: string; children: React.ReactNode }) {
  return (
    <div className="shell-root">
      {/* ── subtle grid noise bg ── */}
      <div className="shell-bg" aria-hidden />

      {/* ── top bar ── */}
      <header className="shell-header">
        <div className="shell-header-inner">
          <Link href="/dashboard" className="shell-brand">
            <span className="shell-brand-icon">
              <Activity size={18} strokeWidth={2.5} />
            </span>
            <span className="shell-brand-name">CrowdFlow</span>
            {props.title && (
              <span className="shell-brand-sep">/</span>
            )}
            {props.title && (
              <span className="shell-brand-sub">{props.title}</span>
            )}
          </Link>

          <div className="shell-header-end">
            <Show when="signed-in">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "shell-user-avatar",
                  },
                }}
              />
            </Show>
            <Show when="signed-out">
              <SignInButton>
                <button className="shell-signin-btn">Sign in</button>
              </SignInButton>
            </Show>
          </div>
        </div>
      </header>

      {/* ── page content ── */}
      <main className="shell-main">{props.children}</main>

      {/* ── macOS dock (signed-in only) ── */}
      <Show when="signed-in">
        <MacDock />
      </Show>
    </div>
  );
}
