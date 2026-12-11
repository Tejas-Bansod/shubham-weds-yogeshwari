"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ToranDividerProps {
  className?: string;
  label?: string;
}

/**
 * Animated traditional Toran (mango-leaf & marigold garland) section divider.
 */
export function ToranDivider({ className, label }: ToranDividerProps) {
  const scallops = Array.from({ length: 8 }, (_, i) => i);

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center py-6 select-none overflow-hidden",
        className
      )}
    >
      <motion.svg
        viewBox="0 0 800 72"
        className="w-full max-w-3xl h-14 overflow-visible"
        initial={{ opacity: 0, scaleX: 0.85 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Golden thread */}
        <path
          d="M 20 14 Q 400 28 780 14"
          fill="none"
          stroke="#C99A3B"
          strokeWidth="2"
          strokeDasharray="4 4"
        />

        {/* Mango-leaf & marigold scallops */}
        {scallops.map((i) => {
          const x = 65 + i * 95;
          return (
            <g key={i} transform={`translate(${x}, 18)`}>
              {/* Mango leaf */}
              <motion.path
                d="M 0 0 C -10 16, -6 34, 0 42 C 6 34, 10 16, 0 0 Z"
                fill="#2B5B42"
                initial={{ rotate: -6 }}
                animate={{ rotate: [ -4, 4, -4 ] }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  delay: i * 0.2,
                  ease: "easeInOut",
                }}
              />
              {/* Marigold blossom */}
              <circle cx="0" cy="4" r="7.5" fill="#E88D14" />
              <circle cx="0" cy="4" r="4" fill="#F4B41A" />
            </g>
          );
        })}

        {/* Center Sindoor Kalash / Lotus Medallion */}
        <g transform="translate(400, 26)">
          <circle r="14" fill="#8B1E24" stroke="#E8C872" strokeWidth="2.5" />
          <circle r="6" fill="#E8C872" />
        </g>
      </motion.svg>

      {label && (
        <span className="mt-1 font-display text-xs tracking-[0.28em] uppercase text-gold">
          {label}
        </span>
      )}
    </div>
  );
}
