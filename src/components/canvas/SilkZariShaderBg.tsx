"use client";

import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { silkZariFragmentShader, silkZariVertexShader } from "@/shaders";
import { cn } from "@/lib/utils";

export interface SilkZariShaderBgProps {
  variant?: "crimson" | "ivory";
  className?: string;
}

const VARIANT_PALETTES = {
  crimson: {
    base: [0.35, 0.06, 0.08],
    accent: [0.55, 0.12, 0.14],
    gold: [0.91, 0.78, 0.45],
  },
  ivory: {
    base: [0.984, 0.965, 0.933],
    accent: [0.953, 0.91, 0.839],
    gold: [0.788, 0.604, 0.231],
  },
} as const;

/**
 * Full-bleed OGL WebGL shader rendering flowing Banarasi silk folds
 * with subtle woven zari gold shimmer.
 */
export function SilkZariShaderBg({
  variant = "ivory",
  className,
}: SilkZariShaderBgProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const renderer = new Renderer({
      dpr: isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
      alpha: true,
    });
    const gl = renderer.gl;
    gl.canvas.style.width = "100%";
    gl.canvas.style.height = "100%";
    gl.canvas.style.display = "block";
    container.appendChild(gl.canvas);

    const palette = VARIANT_PALETTES[variant];
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const geometry = new Triangle(gl);
    const program = new Program(gl, {
      vertex: silkZariVertexShader,
      fragment: silkZariFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: [0.5, 0.5] },
        uResolution: { value: [container.clientWidth, container.clientHeight] },
        uBaseColor: { value: [...palette.base] },
        uAccentColor: { value: [...palette.accent] },
        uGoldColor: { value: [...palette.gold] },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });

    const resize = () => {
      if (!container) return;
      const width = container.clientWidth || 1;
      const height = container.clientHeight || 1;
      renderer.setSize(width, height);
      program.uniforms.uResolution.value = [width, height];
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouse.tx = (e.clientX - rect.left) / rect.width;
      mouse.ty = 1.0 - (e.clientY - rect.top) / rect.height;
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    resize();

    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      mouse.x += (mouse.tx - mouse.x) * 0.05;
      mouse.y += (mouse.ty - mouse.y) * 0.05;
      program.uniforms.uTime.value = (now - start) * 0.001;
      program.uniforms.uMouse.value = [mouse.x, mouse.y];
      renderer.render({ scene: mesh });
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    />
  );
}
