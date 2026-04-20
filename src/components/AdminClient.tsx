"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, RefreshCw } from "lucide-react";

import { useZones } from "@/lib/useZones";
import type { CrowdLevel } from "@/lib/zones";
import type { ZoneLive } from "@/lib/zones";
import { DEFAULT_STADIUM_ID, INDIA_STADIUMS, stadiumLabel } from "@/lib/stadiums";

const CROWD_LEVELS: { id: CrowdLevel; label: string }[] = [
  { id: "low",     label: "Low"     },
  { id: "medium",  label: "Medium"  },
  { id: "high",    label: "High"    },
  { id: "unknown", label: "Unknown" },
];

/* ── helpers ── */
function crowdClass(level: CrowdLevel) {
  switch (level) {
    case "low":     return "crowd-badge--low";
    case "medium":  return "crowd-badge--medium";
    case "high":    return "crowd-badge--high";
    default:        return "crowd-badge--unknown";
  }
}
function dotClass(level: CrowdLevel) {
  switch (level) {
    case "low":    return "crowd-dot--low";
    case "medium": return "crowd-dot--medium";
    case "high":   return "crowd-dot--high";
    default:       return "crowd-dot--unknown";
  }
}
function ageLabel(updatedAtMs: number, nowMs: number) {
  const diffS = Math.floor((nowMs - updatedAtMs) / 1000);
  if (updatedAtMs === 0) return "Never";
  if (diffS < 60)  return `${diffS}s ago`;
  const diffM = Math.floor(diffS / 60);
  if (diffM < 60)  return `${diffM}m ago`;
  return `${Math.floor(diffM / 60)}h ago`;
}

function useNow(ms: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/* ───────────────────────────────────────── */
export function AdminClient() {
  const [stadiumId, setStadiumId] = useState<string>(DEFAULT_STADIUM_ID);
  const stadium = useMemo(
    () => INDIA_STADIUMS.find((s) => s.id === stadiumId) ?? INDIA_STADIUMS[0]!,
    [stadiumId],
  );

  const { data, error } = useZones({ pollMs: 1000, stadiumId });
  const zones = useMemo(() => data?.zones ?? [], [data]);
  const now   = useNow(1000);

  /* editor state */
  const [zoneId,      setZoneId]      = useState<string>("");
  const [crowdLevel,  setCrowdLevel]  = useState<CrowdLevel>("medium");
  const [waitTimeMin, setWaitTimeMin] = useState<string>("10");
  const [saving,      setSaving]      = useState(false);
  const [savedAt,     setSavedAt]     = useState<number | null>(null);
  const [saveError,   setSaveError]   = useState<string | null>(null);

  const selected = useMemo(() => zones.find((z) => z.id === zoneId) ?? null, [zones, zoneId]);

  async function save() {
    setSaving(true);
    setSaveError(null);
    try {
      const w =
        waitTimeMin.trim() === "" ? null : Math.max(0, Math.min(240, Number(waitTimeMin)));
      const res = await fetch("/api/admin/zones", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stadiumId,
          id: zoneId,
          crowdLevel,
          waitTimeMin: Number.isNaN(w) ? null : w,
        }),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `HTTP ${res.status}`);
      }
      setSavedAt(Date.now());
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-grid">

      {/* ── Editor card ── */}
      <div className="admin-editor">
        <p className="admin-editor-title">Update Zone Status</p>

        <div style={{ marginTop: "0.75rem" }}>
          <label className="admin-label">
            Stadium
            <select
              value={stadiumId}
              onChange={(e) => {
                setStadiumId(e.target.value);
                setZoneId("");
              }}
              className="admin-select"
            >
              {INDIA_STADIUMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {stadiumLabel(s)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="admin-fields" style={{ gridTemplateColumns: "1fr 1fr 1fr auto" }}>
          {/* zone select */}
          <label className="admin-label" style={{ gridColumn: "span 1" }}>
            Zone
            <select
              value={zoneId}
              onChange={(e) => {
                const next = e.target.value;
                setZoneId(next);
                const z = zones.find((x) => x.id === next) ?? null;
                if (z) {
                  setCrowdLevel(z.crowdLevel);
                  setWaitTimeMin(z.waitTimeMin !== null ? String(z.waitTimeMin) : "");
                }
              }}
              className="admin-select"
            >
              <option value="" disabled>Select zone…</option>
              {zones.map((z) => (
                <option key={z.id} value={z.id}>{z.name}</option>
              ))}
            </select>
          </label>

          {/* crowd level */}
          <label className="admin-label">
            Crowd Level
            <select
              value={crowdLevel}
              onChange={(e) => setCrowdLevel(e.target.value as CrowdLevel)}
              className="admin-select"
            >
              {CROWD_LEVELS.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </label>

          {/* wait time */}
          <label className="admin-label">
            Wait (min)
            <input
              inputMode="numeric"
              value={waitTimeMin}
              onChange={(e) => setWaitTimeMin(e.target.value)}
              className="admin-input"
              placeholder="e.g. 5"
            />
          </label>

          {/* publish */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
            <button
              type="button"
              disabled={!zoneId || saving}
              onClick={save}
              className="admin-publish-btn"
            >
              {saving
                ? <Loader2 size={15} className="animate-spin" />
                : <Check size={15} />}
              Publish
            </button>
          </div>
        </div>

        {/* selected zone guidance */}
        {selected && (
          <div style={{
            marginTop: "1rem",
            padding: "0.75rem 1rem",
            borderRadius: 12,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid var(--border)",
            fontSize: "0.82rem",
            color: "var(--fg-muted)",
          }}>
            📍 {selected.guidance}
          </div>
        )}

        {/* feedback */}
        {savedAt && !saveError && (
          <div className="admin-feedback admin-feedback--ok">
            ✓ Published {Math.floor((now - savedAt) / 1000)}s ago — live in 1s
          </div>
        )}
        {saveError && (
          <div className="admin-feedback admin-feedback--err">
            ✕ {saveError}
          </div>
        )}
        {error && (
          <div className="admin-feedback admin-feedback--err">
            Live data error: {error}
          </div>
        )}
      </div>

      {/* ── Live status table ── */}
      <div className="admin-table-card">
        <div className="admin-table-header">
          <span className="admin-table-title">All Zones — Live Status</span>
          <span style={{ color: "var(--fg-faint)", fontSize: "0.72rem" }}>
            {stadium.name}
          </span>
          <span className="live-badge">
            <span className="live-badge-dot" />
            Live
          </span>
        </div>

        <table className="admin-table">
          <thead>
            <tr>
              <th>Zone</th>
              <th>Type</th>
              <th>Crowd</th>
              <th>Wait</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {zones.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--fg-faint)", padding: "2rem" }}>
                  Loading zones…
                </td>
              </tr>
            ) : (
              zones.map((z: ZoneLive) => (
                <tr
                  key={z.id}
                  style={{
                    cursor: "pointer",
                    background: z.id === zoneId ? "rgba(255,255,255,0.04)" : undefined,
                  }}
                  onClick={() => setZoneId(z.id)}
                >
                  <td style={{ fontWeight: 500 }}>{z.name}</td>
                  <td>
                    <span className="zone-type-pill">{z.type}</span>
                  </td>
                  <td>
                    <span className={`crowd-badge ${crowdClass(z.crowdLevel)}`}>
                      <span className={`crowd-dot ${dotClass(z.crowdLevel)}`} />
                      {z.crowdLevel.charAt(0).toUpperCase() + z.crowdLevel.slice(1)}
                    </span>
                  </td>
                  <td className="wait-label">
                    {z.waitTimeMin !== null ? `${z.waitTimeMin} min` : "—"}
                  </td>
                  <td>
                    <span className={`age-label ${z.isStale ? "age-label--stale" : ""}`}>
                      {z.updatedAtMs === 0
                        ? "Never"
                        : ageLabel(z.updatedAtMs, now)}
                      {z.isStale && " ⚠"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div style={{
          padding: "0.75rem 1.25rem",
          borderTop: "1px solid var(--border)",
          fontSize: "0.72rem",
          color: "var(--fg-faint)",
          display: "flex",
          alignItems: "center",
          gap: "0.4rem",
        }}>
          <RefreshCw size={11} />
          Auto-refreshes every second · Click a row to pre-fill the editor
        </div>
      </div>
    </div>
  );
}
