"use client";

import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { WEDDING_ASSETS } from "@/lib/assets";
import { cn } from "@/lib/utils";

export interface PatrikaEnvelopeRevealProps {
  blessing?: string;
  coupleTitle?: string;
  subtitle?: string;
  ctaLabel?: string;
  defaultOpen?: boolean;
  onOpen?: () => void;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Interactive Shubh Vivah Patrika seal & curtain reveal.
 * Guests click the embossed gold & sindoor seal to unfold the invitation content.
 */
export function PatrikaEnvelopeReveal({
  blessing = "॥ श्री गणेशाय नमः ॥",
  coupleTitle = "शुभ विवाह • Shubh Vivah",
  subtitle = "Tap the royal seal to unfold the invitation",
  ctaLabel = "Open Patrika",
  defaultOpen = false,
  onOpen,
  children,
  className,
}: PatrikaEnvelopeRevealProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const handleOpen = () => {
    setIsOpen(true);
    onOpen?.();
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-border-gold bg-surface/80",
        className
      )}
    >
      {/* Revealed invitation content */}
      <motion.div
        initial={false}
        animate={{
          opacity: isOpen ? 1 : 0.15,
          scale: isOpen ? 1 : 0.97,
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-0"
      >
        {children}
      </motion.div>

      {/* Royal Crimson & Zari Curtain Seal */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="patrika-curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.65, delay: 0.25 } }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center"
          >
            {/* Left & Right unfolding panels */}
            <motion.div
              exit={{ x: "-100%" }}
              transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-sindoor-deep via-sindoor to-sindoor-deep border-r border-gold/40"
            />
            <motion.div
              exit={{ x: "100%" }}
              transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-sindoor-deep via-sindoor to-sindoor-deep border-l border-gold/40"
            />

            {/* Center Gold Seal Button */}
            <motion.div
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="relative z-10 flex flex-col items-center gap-5 max-w-md"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-light/60 bg-background/95 p-1.5 shadow-md">
                <img
                  src={WEDDING_ASSETS.images.lordGaneshaIcon}
                  alt="Lord Ganesha"
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="font-display text-xs tracking-[0.35em] uppercase text-gold-light">
                {blessing}
              </p>

              <h3 className="font-display text-3xl md:text-4xl text-background drop-shadow">
                {coupleTitle}
              </h3>

              <motion.button
                type="button"
                onClick={handleOpen}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.96 }}
                className="group relative flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-gold-light bg-gradient-to-br from-gold-light via-gold to-marigold text-sindoor-deep shadow-[0_0_40px_rgba(232,200,114,0.45)] cursor-pointer"
              >
                <span className="absolute inset-1.5 rounded-full border border-sindoor-deep/30" />
                <Sparkles className="h-6 w-6 mb-1 transition-transform group-hover:rotate-12" />
                <span className="font-display text-[11px] font-bold tracking-widest uppercase">
                  {ctaLabel}
                </span>
              </motion.button>

              <p className="text-xs md:text-sm text-gold-light/85">{subtitle}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
