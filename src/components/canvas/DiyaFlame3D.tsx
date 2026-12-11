"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WEDDING_THEME } from "@/lib/theme";
import { diyaFlameFragmentShader, diyaFlameVertexShader } from "@/shaders";

export interface DiyaFlame3DProps {
  scale?: number;
  position?: [number, number, number];
}

/**
 * Procedural 3D brass Diya (traditional oil lamp) with an animated GLSL flame shader.
 */
export function DiyaFlame3D({
  scale = 1,
  position = [0, -0.35, 0],
}: DiyaFlame3DProps) {
  const lightRef = useRef<THREE.PointLight>(null);

  const flameUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  // Brass bowl profile for LatheGeometry
  const bowlPoints = useMemo(
    () => [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.32, 0.02),
      new THREE.Vector2(0.55, 0.14),
      new THREE.Vector2(0.68, 0.32),
      new THREE.Vector2(0.62, 0.34),
      new THREE.Vector2(0.46, 0.18),
      new THREE.Vector2(0.0, 0.12),
    ],
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    flameUniforms.uTime.value = t;
    if (lightRef.current) {
      lightRef.current.intensity = 2.1 + Math.sin(t * 9.5) * 0.25;
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Warm flickering light */}
      <pointLight
        ref={lightRef}
        position={[0, 0.72, 0.15]}
        color={WEDDING_THEME.colors.haldi}
        intensity={2.2}
        distance={5}
      />

      {/* Brass Diya bowl */}
      <mesh>
        <latheGeometry args={[bowlPoints, 32]} />
        <meshStandardMaterial
          color={WEDDING_THEME.colors.gold}
          metalness={0.88}
          roughness={0.24}
        />
      </mesh>

      {/* Ghee / Oil pool */}
      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.48, 32]} />
        <meshStandardMaterial
          color={WEDDING_THEME.colors.marigold}
          metalness={0.2}
          roughness={0.15}
        />
      </mesh>

      {/* Shader-driven flickering flame */}
      <mesh position={[0, 0.56, 0]}>
        <coneGeometry args={[0.14, 0.55, 24, 16, true]} />
        <shaderMaterial
          vertexShader={diyaFlameVertexShader}
          fragmentShader={diyaFlameFragmentShader}
          uniforms={flameUniforms}
          transparent
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
