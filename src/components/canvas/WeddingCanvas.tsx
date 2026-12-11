"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { Suspense } from "react";

interface WeddingCanvasProps extends CanvasProps {
  children: React.ReactNode;
}

/**
 * Reusable React Three Fiber Canvas wrapper for 3D models, lighting, and shaders.
 */
export function WeddingCanvas({ children, ...props }: WeddingCanvasProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 0, 5], fov: 45 }}
      {...props}
    >
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}
