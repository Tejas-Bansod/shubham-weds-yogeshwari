"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WEDDING_THEME } from "@/lib/theme";

export interface FloatingMarigoldPetalsProps {
  count?: number;
  spread?: number;
}

interface PetalSeed {
  x: number;
  y: number;
  z: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  phase: number;
  scale: number;
}

function createSeeds(count: number, spread: number): PetalSeed[] {
  const seeds: PetalSeed[] = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin((i + 17) * 78.233) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin((i + 53) * 39.425) * 43758.5453;
    const r3 = s3 - Math.floor(s3);

    seeds.push({
      x: (r1 - 0.5) * spread,
      y: (r2 - 0.5) * spread,
      z: (r3 - 0.5) * 4.0,
      speedY: 0.22 + r1 * 0.26,
      swayAmp: 0.3 + r2 * 0.45,
      swayFreq: 0.6 + r3 * 0.9,
      rotSpeedX: (r1 - 0.5) * 0.9,
      rotSpeedY: (r2 - 0.5) * 1.1,
      rotSpeedZ: (r3 - 0.5) * 0.8,
      phase: r3 * Math.PI * 2,
      scale: 0.12 + r1 * 0.1,
    });
  }
  return seeds;
}

/**
 * Builds an organic, cupped & ruffled flower petal BufferGeometry
 * (resembling a marigold / rose petal rather than a flat disc).
 */
function createCurvedPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.5);
  shape.bezierCurveTo(0.32, -0.35, 0.52, 0.05, 0.36, 0.42);
  // Subtle notched/scalloped marigold tip
  shape.bezierCurveTo(0.22, 0.56, 0.08, 0.48, 0.0, 0.54);
  shape.bezierCurveTo(-0.08, 0.48, -0.22, 0.56, -0.36, 0.42);
  shape.bezierCurveTo(-0.52, 0.05, -0.32, -0.35, 0, -0.5);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural 3D cup + tip curl + soft ruffle
    const cup = -(x * x) * 0.55;
    const curl = Math.sin((y + 0.5) * Math.PI) * 0.16;
    const ruffle = Math.sin(x * 8.0) * Math.max(0, y) * 0.06;
    pos.setZ(i, cup + curl + ruffle);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Instanced 3D curved marigold & rose petals gently drifting in the breeze.
 */
export function FloatingMarigoldPetals({
  count = 48,
  spread = 9,
}: FloatingMarigoldPetalsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => createSeeds(count, spread), [count, spread]);
  const petalGeometry = useMemo(() => createCurvedPetalGeometry(), []);

  const colors = useMemo(() => {
    const palette = [
      new THREE.Color(WEDDING_THEME.colors.marigold),
      new THREE.Color(WEDDING_THEME.colors.haldi),
      new THREE.Color(WEDDING_THEME.colors.sindoorBright),
      new THREE.Color("#D94B43"),
    ];
    return seeds.map((_, i) => palette[i % palette.length]);
  }, [seeds]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = state.clock.elapsedTime;
    const halfSpread = spread * 0.55;

    for (let i = 0; i < seeds.length; i++) {
      const p = seeds[i];
      const yOffset = (p.y - t * p.speedY + halfSpread) % (halfSpread * 2);
      const wrappedY = yOffset < -halfSpread ? yOffset + halfSpread * 2 : yOffset;

      dummy.position.set(
        p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp,
        wrappedY,
        p.z
      );
      dummy.rotation.set(
        Math.sin(t * 0.8 + p.phase) * 0.7 + t * p.rotSpeedX,
        t * p.rotSpeedY + p.phase,
        Math.cos(t * p.swayFreq + p.phase) * 0.6 + t * p.rotSpeedZ * 0.3
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, colors[i]);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[petalGeometry, undefined, count]}
    >
      <meshStandardMaterial
        roughness={0.78}
        metalness={0.04}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}
