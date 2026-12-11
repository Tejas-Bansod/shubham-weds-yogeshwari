"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export type CeremonyRitualTheme = "haldi" | "mehendi" | "sangeet" | "vivah";

export interface CeremonyEvent {
  id: string;
  ritual: CeremonyRitualTheme;
  title: string;
  subtitle?: string;
  date: string;
  time: string;
  venue: string;
  description?: string;
}

export interface CeremonyTimelineProps {
  events?: CeremonyEvent[];
  className?: string;
}

const RITUAL_STYLES: Record<
  CeremonyRitualTheme,
  { badge: string; border: string; accent: string }
> = {
  haldi: {
    badge: "bg-haldi/20 text-sindoor-deep border-haldi/50",
    border: "border-haldi/45",
    accent: "bg-gradient-to-r from-haldi to-marigold",
  },
  mehendi: {
    badge: "bg-mehendi/15 text-mehendi border-mehendi/40",
    border: "border-mehendi/40",
    accent: "bg-mehendi",
  },
  sangeet: {
    badge: "bg-peacock/15 text-peacock border-peacock/40",
    border: "border-peacock/40",
    accent: "bg-peacock",
  },
  vivah: {
    badge: "bg-sindoor/15 text-sindoor border-sindoor/40",
    border: "border-sindoor/45",
    accent: "bg-gradient-to-r from-sindoor-deep via-sindoor to-gold",
  },
};

export const DEFAULT_CEREMONY_EVENTS: CeremonyEvent[] = [
  {
    id: "haldi",
    ritual: "haldi",
    title: "हळद • Haldi Ubtan",
    date: "13 Feb 2027",
    time: "10:00 AM",
    venue: "Courtyard Lawn",
    description: "Sacred turmeric blessings with marigold showers & dholak.",
  },
  {
    id: "mehendi",
    ritual: "mehendi",
    title: "मेहंदी • Mehendi",
    date: "13 Feb 2027",
    time: "04:00 PM",
    venue: "Bageecha Pavilion",
    description: "Intricate henna artistry, folk melodies & festive sweets.",
  },
  {
    id: "sangeet",
    ritual: "sangeet",
    title: "संगीत • Sangeet Sandhya",
    date: "13 Feb 2027",
    time: "07:30 PM",
    venue: "Rajwada Darbar Hall",
    description: "An evening of classical rhythms, family dances & celebration.",
  },
  {
    id: "vivah",
    ritual: "vivah",
    title: "शुभमंगल • Shubh Vivah",
    date: "14 Feb 2027",
    time: "11:30 AM",
    venue: "Mandapam Courtyard",
    description: "Baraat welcome, Mangalashtak, Varmala & sacred Saptapadi.",
  },
];

/**
 * GSAP ScrollTrigger-animated Indian wedding ceremony cards.
 */
export function CeremonyTimeline({
  events = DEFAULT_CEREMONY_EVENTS,
  className,
}: CeremonyTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".ceremony-card", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.14,
        ease: "power3.out",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top 82%",
          once: true,
        },
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-4", className)}
    >
      {events.map((ev) => {
        const style = RITUAL_STYLES[ev.ritual];
        return (
          <article
            key={ev.id}
            className={cn(
              "ceremony-card group relative overflow-hidden rounded-t-[2.75rem] rounded-b-2xl border bg-surface/65 p-6 transition-transform duration-300 hover:-translate-y-1.5",
              style.border
            )}
          >
            <div className={cn("absolute inset-x-0 top-0 h-1.5", style.accent)} />

            <span
              className={cn(
                "inline-block rounded-full border px-3 py-0.5 text-[11px] font-semibold uppercase tracking-widest",
                style.badge
              )}
            >
              {ev.ritual}
            </span>

            <h3 className="mt-4 font-display text-2xl text-sindoor-deep">
              {ev.title}
            </h3>

            {ev.description && (
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {ev.description}
              </p>
            )}

            <dl className="mt-5 space-y-2 border-t border-border-gold/60 pt-4 text-xs text-foreground/85">
              <div className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 text-gold shrink-0" />
                <dd>{ev.date}</dd>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-gold shrink-0" />
                <dd>{ev.time}</dd>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-gold shrink-0" />
                <dd>{ev.venue}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}
