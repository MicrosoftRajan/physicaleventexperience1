"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Text } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

type Tower = {
  id: string;
  name: string;
  type: string;
  x: number; // -1..1
  y: number; // -1..1
  w: number; // 0..1
  h: number; // 0..1
  i: number; // 0..1 intensity
  crowdLevel: string;
  waitTimeMin: number | null;
};

function colorFor(i: number) {
  // green -> yellow -> red
  const g = new THREE.Color("#22c55e");
  const y = new THREE.Color("#f59e0b");
  const r = new THREE.Color("#ef4444");
  if (i < 0.5) return g.clone().lerp(y, i / 0.5);
  return y.clone().lerp(r, (i - 0.5) / 0.5);
}

export default function Stadium3D(props: { towers: Tower[] }) {
  const ambient = useMemo(() => new THREE.Color("#0b1220"), []);

  return (
    <div className="h-[65vh] min-h-[520px] w-full">
      <Canvas
        camera={{ position: [0, 1.4, 2.2], fov: 45 }}
        gl={{ antialias: true }}
        dpr={[1, 2]}
      >
        <color attach="background" args={[ambient]} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[2, 3, 2]} intensity={1.2} />

        <group rotation={[-0.25, 0, 0]}>
          <Ground />
          <StadiumBowl />
          {props.towers.map((t) => (
            <TrafficTower key={t.id} t={t} />
          ))}
        </group>

        <OrbitControls
          enablePan
          enableZoom
          minDistance={1.4}
          maxDistance={4.2}
          maxPolarAngle={Math.PI / 2.2}
        />
      </Canvas>
    </div>
  );
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} receiveShadow>
      <planeGeometry args={[4, 4]} />
      <meshStandardMaterial color="#0f172a" />
    </mesh>
  );
}

function StadiumBowl() {
  return (
    <group>
      <mesh position={[0, 0.02, 0]}>
        <ringGeometry args={[0.65, 1.35, 64]} />
        <meshStandardMaterial color="#111c33" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.025, 0]}>
        <circleGeometry args={[0.62, 64]} />
        <meshStandardMaterial color="#0f2a2a" />
      </mesh>
    </group>
  );
}

function TrafficTower({ t }: { t: Tower }) {
  const height = 0.06 + t.i * 0.65;
  const c = colorFor(t.i);
  const label = `${t.name}${t.waitTimeMin !== null ? ` • ${t.waitTimeMin}m` : ""}`;

  return (
    <group position={[t.x * 1.3, 0, t.y * 1.0]}>
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[Math.max(0.06, t.w * 0.8), height, Math.max(0.06, t.h * 0.8)]} />
        <meshStandardMaterial color={c} emissive={c.clone().multiplyScalar(0.15)} />
      </mesh>
      <mesh position={[0, 0.01, 0]}>
        <circleGeometry args={[0.05 + t.i * 0.06, 24]} />
        <meshStandardMaterial color={c} transparent opacity={0.55} />
      </mesh>
      <Text
        position={[0, height + 0.05, 0]}
        fontSize={0.05}
        color="#e5e7eb"
        anchorX="center"
        anchorY="middle"
        maxWidth={0.9}
      >
        {label}
      </Text>
    </group>
  );
}

