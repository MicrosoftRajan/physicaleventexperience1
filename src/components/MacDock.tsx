"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  LayoutDashboard,
  Map,
  Layers3,
  Flame,
  MapPin,
  ShieldCheck,
  CircleHelp,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/map",       icon: Map,             label: "Live Map"   },
  { href: "/map-3d",    icon: Layers3,          label: "3D View"    },
  { href: "/heatmap",   icon: Flame,            label: "Heatmap"    },
  { href: "/where",     icon: MapPin,           label: "Location"   },
  { href: "/tour",      icon: CircleHelp,       label: "Tour"       },
  { href: "/admin",     icon: ShieldCheck,      label: "Admin"      },
];

const BASE_SIZE   = 52;   // px — default icon container size
const PEAK_SIZE   = 88;   // px — max size when cursor is directly on item
const SPREAD      = 2;    // how many neighbours get the zoom spread

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

export function MacDock() {
  const pathname   = usePathname();
  const dockRef    = useRef<HTMLDivElement>(null);
  const [mouse, setMouse] = useState<number | null>(null); // fractional index under cursor

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = dockRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const itemW = rect.width / NAV_ITEMS.length;
    setMouse(x / itemW - 0.5); // centre offset per item slot
  }

  function handleMouseLeave() {
    setMouse(null);
  }

  function sizeFor(index: number): number {
    if (mouse === null) return BASE_SIZE;
    const dist = Math.abs(index - mouse);
    if (dist > SPREAD) return BASE_SIZE;
    const t = 1 - dist / SPREAD;
    return lerp(BASE_SIZE, PEAK_SIZE, t);
  }

  return (
    <div className="dock-wrapper">
      <div
        ref={dockRef}
        className="dock-bar"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {NAV_ITEMS.map((item, i) => {
          const Icon    = item.icon;
          const isActive = pathname.startsWith(item.href);
          const size    = sizeFor(i);
          const scale   = size / BASE_SIZE;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="dock-item-link"
            >
              {/* float label on hover */}
              <span className="dock-label">{item.label}</span>

              <div
                className={`dock-icon ${isActive ? "dock-icon--active" : ""}`}
                style={{
                  width:  size,
                  height: size,
                  transform: `scale(${scale}) translateY(${mouse !== null ? -Math.max(0, (size - BASE_SIZE) * 0.3) : 0}px)`,
                }}
              >
                <Icon
                  style={{
                    width:  size * 0.46,
                    height: size * 0.46,
                  }}
                />
              </div>

              {/* active dot */}
              {isActive && <span className="dock-active-dot" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
