"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface PheraCountdownProps {
  targetDate: string; // ISO date string e.g. "2027-02-14T11:30:00+05:30"
  heading?: string;
  labels?: {
    days?: string;
    hours?: string;
    minutes?: string;
    seconds?: string;
  };
  className?: string;
}

function getTimeLeft(targetMs: number) {
  const diff = Math.max(0, targetMs - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Jharokha-arched countdown timer to the auspicious wedding Muhurat.
 */
export function PheraCountdown({
  targetDate,
  heading = "शुभ मुहूर्त • Auspicious Muhurat",
  labels,
  className,
}: PheraCountdownProps) {
  const targetMs = new Date(targetDate).getTime();
  const [timeLeft, setTimeLeft] = useState(() => ({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  }));

  useEffect(() => {
    const update = () => setTimeLeft(getTimeLeft(targetMs));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  const units = [
    { key: "days" as const, label: labels?.days ?? "Days" },
    { key: "hours" as const, label: labels?.hours ?? "Hours" },
    { key: "minutes" as const, label: labels?.minutes ?? "Minutes" },
    { key: "seconds" as const, label: labels?.seconds ?? "Seconds" },
  ];

  return (
    <div className={cn("space-y-6 text-center", className)}>
      <p className="font-display text-xs md:text-sm tracking-[0.28em] uppercase text-sindoor">
        {heading}
      </p>

      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-2xl mx-auto">
        {units.map((unit) => {
          const val = String(timeLeft[unit.key]).padStart(2, "0");
          return (
            <div
              key={unit.key}
              className="relative flex flex-col items-center justify-center rounded-t-[2rem] sm:rounded-t-[3.5rem] rounded-b-xl sm:rounded-b-2xl border border-border-gold bg-gradient-to-b from-surface to-background px-1.5 py-3.5 sm:px-4 sm:py-6 shadow-sm"
            >
              {/* Inner gold arch accent */}
              <div className="pointer-events-none absolute inset-1 sm:inset-1.5 rounded-t-[1.75rem] sm:rounded-t-[3.2rem] rounded-b-lg sm:rounded-b-xl border border-gold/25" />

              <div className="relative h-9 sm:h-12 flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={val}
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -18, opacity: 0 }}
                    transition={{ duration: 0.28, ease: "easeOut" }}
                    className="font-display text-2xl sm:text-3xl md:text-4xl text-sindoor-deep tabular-nums"
                  >
                    {val}
                  </motion.span>
                </AnimatePresence>
              </div>

              <span className="mt-1 sm:mt-2 text-[10px] sm:text-xs font-medium tracking-wider uppercase text-muted">
                {unit.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
