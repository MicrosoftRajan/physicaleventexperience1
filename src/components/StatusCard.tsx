 "use client";

import Link from "next/link";
import clsx from "clsx";

export type StatusTone = "green" | "yellow" | "red" | "black";

/* ── All cards are black — tone only affects the accent stripe/dot color ── */
const toneAccent: Record<StatusTone, { dot: string; bg: string }> = {
  green:  { dot: "bg-emerald-400", bg: "rgba(52,211,153,0.12)" },
  yellow: { dot: "bg-amber-400",   bg: "rgba(251,191,36,0.10)" },
  red:    { dot: "bg-rose-400",    bg: "rgba(251,113,133,0.10)" },
  black:  { dot: "bg-zinc-500",    bg: "rgba(255,255,255,0.05)" },
};

export function StatusCard(props: {
  tone: StatusTone;
  icon: React.ReactNode;
  label: string;
  primary: React.ReactNode;
  secondary: string;
  href: string;
  className?: string;
  rightAdornment?: React.ReactNode;
}) {
  const accent = toneAccent[props.tone];

  return (
    <Link
      href={props.href}
      className={clsx(
        "group block rounded-3xl border transition-all duration-200",
        "bg-[#0a0a0a] border-white/[0.07] text-white",
        "shadow-[0_4px_24px_rgba(0,0,0,0.14)]",
        "hover:border-white/[0.14] hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(0,0,0,0.22)]",
        props.className,
      )}
    >
      {/* top tone bar */}
      <div
        className="h-px w-full rounded-t-3xl"
        style={{ background: `linear-gradient(90deg, transparent 0%, ${accent.dot.replace("bg-", "")} 50%, transparent 100%)`, opacity: 0 }}
        aria-hidden
      />

      <div className="p-4 flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          {/* label + icon row */}
          <div className="flex items-center gap-2.5 mb-3">
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-2xl flex-shrink-0"
              style={{ background: accent.bg }}
            >
              <span className="text-white/80">{props.icon}</span>
            </span>
            <span className="text-xs font-600 tracking-wide text-white/50 uppercase">{props.label}</span>
          </div>

          {/* primary value */}
          <div className="text-lg font-semibold text-white leading-snug mb-1">
            {props.primary}
          </div>

          {/* secondary */}
          <div className="text-sm text-white/40">{props.secondary}</div>
        </div>

        <div className="mt-1 flex shrink-0 items-center gap-2">
          {props.rightAdornment}
          {/* tone dot */}
          <span className={clsx("h-2 w-2 rounded-full flex-shrink-0", accent.dot)} aria-hidden />
          <span className="text-white/30 transition group-hover:translate-x-0.5" aria-hidden>→</span>
        </div>
      </div>
    </Link>
  );
}
