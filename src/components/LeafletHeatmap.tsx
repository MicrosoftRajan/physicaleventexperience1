"use client";

import { useEffect, useMemo } from "react";
import L from "leaflet";
import "leaflet.heat";
import { ImageOverlay, MapContainer, useMap } from "react-leaflet";

type HeatPoint = [number, number, number];

export default function LeafletHeatmap(props: { points: HeatPoint[]; mode?: "color" | "mono" }) {
  const bounds = useMemo(() => [[0, 0], [100, 100]] as [[number, number], [number, number]], []);

  return (
    <div className="h-[60vh] min-h-[420px] w-full">
      <MapContainer
        crs={L.CRS.Simple}
        bounds={bounds}
        zoom={0}
        minZoom={-1}
        maxZoom={2}
        scrollWheelZoom
        className="h-full w-full"
      >
        <ImageOverlay url="/stadium.svg" bounds={bounds} opacity={0.98} />
        <HeatLayer points={props.points} mode={props.mode ?? "mono"} />
      </MapContainer>
    </div>
  );
}

function HeatLayer(props: { points: HeatPoint[]; mode: "color" | "mono" }) {
  const map = useMap();

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const anyL = L as any;
    const layer = anyL.heatLayer(props.points, {
      radius: 18,
      blur: 16,
      minOpacity: 0.22,
      maxZoom: 2,
      gradient:
        props.mode === "mono"
          ? {
              0.0: "#ffffff",
              0.55: "#cfcfcf",
              0.85: "#7a7a7a",
              1.0: "#111111",
            }
          : {
              0.0: "#22c55e", // no traffic
              0.45: "#22c55e",
              0.7: "#f59e0b", // mid traffic
              1.0: "#ef4444", // heavy traffic
            },
    });

    layer.addTo(map);
    return () => {
      map.removeLayer(layer);
    };
  }, [map, props.points, props.mode]);

  return null;
}

