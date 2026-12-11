"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { WEDDING_THEME } from "@/lib/theme";
import { mandalaGlowFragmentShader, mandalaGlowVertexShader } from "@/shaders";

export interface SacredMandala3DProps {
  scale?: number;
  speed?: number;
}

/**
 * Delicate GLSL sacred mandala & lotus filigree backdrop with subtle pointer parallax.
 * Replaces heavy 3D primitives with razor-sharp, airy golden linework.
 */
export function SacredMandala3D({
  scale = 1,
  speed = 0.08,
}: SacredMandala3DProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color(WEDDING_THEME.colors.gold) },
      uColorOuter: { value: new THREE.Color(WEDDING_THEME.colors.sindoor) },
    }),
    []
  );

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.z += delta * speed * 0.25;
      const targetX = state.pointer.y * 0.08;
      const targetY = state.pointer.x * 0.1;
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        targetX,
        0.04
      );
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        targetY,
        0.04
      );
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, -0.5]} scale={scale}>
      <planeGeometry args={[5.4, 5.4]} />
      <shaderMaterial
        vertexShader={mandalaGlowVertexShader}
        fragmentShader={mandalaGlowFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
