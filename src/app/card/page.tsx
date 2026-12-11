"use client";

import { ArrowRight, Mail, MapPin, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PheraCountdown } from "@/components/wedding/PheraCountdown";
import { WEDDING_DATA } from "@/data/wedding";
import { WEDDING_ASSETS } from "@/lib/assets";

const SilkZariShaderBg = dynamic(
  () => import("@/components/canvas/SilkZariShaderBg").then((m) => m.SilkZariShaderBg),
  { ssr: false }
);
const WeddingCanvas = dynamic(
  () => import("@/components/canvas/WeddingCanvas").then((m) => m.WeddingCanvas),
  { ssr: false }
);
const FloatingMarigoldPetals = dynamic(
  () =>
    import("@/components/canvas/FloatingMarigoldPetals").then(
      (m) => m.FloatingMarigoldPetals
    ),
  { ssr: false }
);
const DisintegratingGallery = dynamic(
  () =>
    import("@/components/disintegrating-gallery/disintegrating-gallery").then(
      (m) => m.DisintegratingGallery
    ),
  { ssr: false }
);

function CornerFiligree({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`pointer-events-none absolute h-14 w-14 sm:h-20 sm:w-20 md:h-24 md:w-24 ${className}`}
    >
      <defs>
        <linearGradient id="goldCornerGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E8C872" />
          <stop offset="50%" stopColor="#C99A3B" />
          <stop offset="100%" stopColor="#9A6F1F" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#goldCornerGrad)" strokeLinecap="round">
        <path d="M 8 112 V 32 Q 8 8 32 8 H 112" strokeWidth="2.4" />
        <path d="M 18 112 V 38 Q 18 18 38 18 H 112" strokeWidth="1.2" opacity="0.85" />
        <path
          d="M 28 28 C 46 24, 58 38, 46 50 C 36 60, 24 46, 28 28 Z"
          fill="#E8C872"
          fillOpacity="0.18"
          strokeWidth="1.6"
        />
        <circle cx="37" cy="37" r="3.5" fill="#C99A3B" />
        <circle cx="62" cy="24" r="2.2" fill="#C99A3B" />
        <circle cx="24" cy="62" r="2.2" fill="#C99A3B" />
        <path d="M 52 28 Q 70 28 76 18" strokeWidth="1.1" opacity="0.7" />
        <path d="M 28 52 Q 28 70 18 76" strokeWidth="1.1" opacity="0.7" />
      </g>
    </svg>
  );
}

function CenterCrest({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 32"
      aria-hidden="true"
      className={`pointer-events-none h-5 w-32 sm:h-6 sm:w-44 md:h-7 md:w-52 ${className}`}
    >
      <g fill="none" stroke="#C99A3B" strokeWidth="1.4" strokeLinecap="round">
        <path d="M 6 16 H 58 Q 74 16 90 5 Q 106 16 122 16 H 174" />
        <path d="M 28 22 H 64 Q 78 22 90 28 Q 102 22 116 22 H 152" opacity="0.65" />
        <circle cx="90" cy="16" r="4.5" fill="#E8C872" fillOpacity="0.45" />
        <circle cx="90" cy="16" r="1.8" fill="#8B1E24" stroke="none" />
        <circle cx="64" cy="16" r="2" fill="#C99A3B" />
        <circle cx="116" cy="16" r="2" fill="#C99A3B" />
      </g>
    </svg>
  );
}

function HangingBell({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 70"
      aria-hidden="true"
      className={`pointer-events-none h-12 w-7 sm:h-16 sm:w-9 ${className}`}
    >
      <line x1="20" y1="0" x2="20" y2="26" stroke="#C99A3B" strokeWidth="2" />
      <circle cx="20" cy="14" r="4" fill="#E88D14" />
      <path
        d="M 12 28 C 12 22, 28 22, 28 28 L 33 48 H 7 Z"
        fill="#C99A3B"
        stroke="#8A5A10"
        strokeWidth="1.2"
      />
      <circle cx="20" cy="52" r="3.2" fill="#8B1E24" />
    </svg>
  );
}

export default function CardPage() {
  const [showShlok, setShowShlok] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBgPlaying, setIsBgPlaying] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const bgMusicRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
  }, []);

  const startBgMusic = () => {
    const bg = bgMusicRef.current;
    if (!bg) return;
    bg.volume = 0;
    bg.play()
      .then(() => {
        setIsBgPlaying(true);
        // Gentle 1.2s fade-in
        let vol = 0;
        const step = setInterval(() => {
          vol = Math.min(0.55, vol + 0.05);
          if (bgMusicRef.current) bgMusicRef.current.volume = vol;
          if (vol >= 0.55) clearInterval(step);
        }, 100);
      })
      .catch(() => {
        setIsBgPlaying(false);
      });
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !showShlok) return;

    const tryPlay = async () => {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    };

    tryPlay();
  }, [showShlok]);

  const handleToggleAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleBgMusic = async () => {
    const bg = bgMusicRef.current;
    if (!bg) return;
    if (bg.paused) {
      try {
        bg.volume = 0.55;
        await bg.play();
        setIsBgPlaying(true);
      } catch {
        setIsBgPlaying(false);
      }
    } else {
      bg.pause();
      setIsBgPlaying(false);
    }
  };

  const handleEnterCard = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    try {
      const sfx = new Audio(WEDDING_ASSETS.audio.chimeBell);
      sfx.volume = 0.45;
      void sfx.play();
    } catch {
      // Ignore audio errors if blocked
    }
    setShowShlok(false);
    startBgMusic();
  };

  const { basicDetails, bride, groom, families, ceremonies, additionalInformation, rsvp } =
    WEDDING_DATA;

  const formattedDate = new Date(basicDetails.weddingDate).toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  const activeCeremonies = [...ceremonies]
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);

  const allFamilyHosts = [
    ...(families?.brideFamilyMembers ?? []),
    ...(families?.groomFamilyMembers ?? []),
  ];

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.65, ease: "easeOut" }}
      className="relative min-h-[100dvh] w-full overflow-x-hidden text-foreground"
      style={{
        background:
          "radial-gradient(120% 90% at 50% 15%, #FFFDF8 0%, #FBF3E2 58%, #F2E2C1 100%)",
      }}
    >
      {/* Full-page WebGL Silk Zari Shader & Floating Petals Background */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-55 transform-gpu">
        <SilkZariShaderBg variant="ivory" />
      </div>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-65 transform-gpu">
        <WeddingCanvas>
          <ambientLight intensity={0.8} />
          <directionalLight position={[3, 4, 5]} intensity={1.5} color="#FFF3D6" />
          <FloatingMarigoldPetals count={isMobile ? 12 : 26} />
        </WeddingCanvas>
      </div>

      {/* Subtle Transparent Cultural Assets in Corners */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden transform-gpu">
        <img
          src={WEDDING_ASSETS.images.marigoldIllustration}
          alt=""
          className="absolute -top-6 -left-6 h-28 w-28 sm:h-40 sm:w-40 md:h-48 md:w-48 object-contain opacity-75"
        />
        <img
          src={WEDDING_ASSETS.images.marigoldIllustration}
          alt=""
          className="absolute -top-6 -right-6 h-28 w-28 sm:h-40 sm:w-40 md:h-48 md:w-48 object-contain opacity-75 -scale-x-100"
        />
        <img
          src={WEDDING_ASSETS.images.lotusStacked}
          alt=""
          className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 h-16 w-16 sm:h-24 sm:w-24 object-contain opacity-25"
        />
        <img
          src={WEDDING_ASSETS.images.lotusStacked}
          alt=""
          className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 h-16 w-16 sm:h-24 sm:w-24 object-contain opacity-25 -scale-x-100"
        />
      </div>

      {/* Full-page handmade invitation paper grain (fixed to viewport to avoid scroll repaint) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.16] mix-blend-multiply transform-gpu"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='paper'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='matrix' values='0 0 0 0 0.52  0 0 0 0 0.38  0 0 0 0 0.16  0 0 0 0.75 0'/></filter><rect width='100%25' height='100%25' filter='url(%23paper)'/></svg>\")",
        }}
      />

      {/* Warm edge vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_70px_rgba(176,128,42,0.18)]"
      />

      {/* Full-page Golden Indian Traditional Border (scales with content height) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 sm:inset-3 md:inset-4 rounded-xl sm:rounded-2xl border-2 border-gold/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3.5 sm:inset-5 md:inset-6 rounded-lg sm:rounded-xl border border-dashed border-gold/60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4.5 sm:inset-6.5 md:inset-7.5 rounded-lg border border-sindoor/15"
      />

      {/* 4 Corner Filigrees & Top/Bottom Crests */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <CornerFiligree className="top-2 left-2 sm:top-3 sm:left-3 md:top-4 md:left-4" />
        <CornerFiligree className="top-2 right-2 sm:top-3 sm:right-3 md:top-4 md:right-4 -scale-x-100" />
        <CornerFiligree className="bottom-2 left-2 sm:bottom-3 sm:left-3 md:bottom-4 md:left-4 -scale-y-100" />
        <CornerFiligree className="bottom-2 right-2 sm:bottom-3 sm:right-3 md:bottom-4 md:right-4 -scale-x-100 -scale-y-100" />

        {/* Top & Bottom Center Crests */}
        <div className="absolute top-3 sm:top-4 md:top-5 left-1/2 -translate-x-1/2">
          <CenterCrest />
        </div>
        <div className="absolute bottom-3 sm:bottom-4 md:bottom-5 left-1/2 -translate-x-1/2 rotate-180">
          <CenterCrest />
        </div>
      </div>

      {/* Bottom-left Icon-Only Audio Control (Shlok Mantra & Wedding Music) */}
      <div className="fixed bottom-5 left-5 sm:bottom-8 sm:left-8 z-30">
        <button
          type="button"
          onClick={showShlok ? handleToggleAudio : handleToggleBgMusic}
          aria-label={
            (showShlok ? isPlaying : isBgPlaying) ? "Mute audio" : "Play audio"
          }
          title={(showShlok ? isPlaying : isBgPlaying) ? "Mute Audio" : "Play Audio"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/70 bg-background/90 text-sindoor-deep shadow-md backdrop-blur-sm transition hover:bg-sindoor hover:text-background cursor-pointer"
        >
          {(showShlok ? isPlaying : isBgPlaying) ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Bottom-right Icon-Only Envelope Control */}
      <div className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-30">
        <Link
          href="/"
          aria-label="Open wedding envelope"
          title="Open Envelope"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gold/70 bg-background/90 text-sindoor-deep shadow-md backdrop-blur-sm transition hover:bg-sindoor hover:text-background"
        >
          <Mail className="h-4 w-4" />
        </Link>
      </div>

      {/* 19s Ganesh Mantra Audio */}
      <audio
        ref={audioRef}
        src={WEDDING_ASSETS.audio.ganeshMantra}
        preload="auto"
        onEnded={() => {
          try {
            const sfx = new Audio(WEDDING_ASSETS.audio.chimeBell);
            sfx.volume = 0.45;
            void sfx.play();
          } catch {
            // Ignore audio errors if blocked
          }
          setShowShlok(false);
          startBgMusic();
        }}
      />

      {/* Looping Wedding Background Music (starts right after Shlok ends) */}
      <audio
        ref={bgMusicRef}
        src={WEDDING_ASSETS.audio.weddingMusic}
        preload="none"
        loop
      />

      <AnimatePresence mode="wait">
        {showShlok ? (
          /* Sacred Shlok Intro Screen */
          <motion.section
            key="shlok-intro"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -18, transition: { duration: 0.65, ease: "easeInOut" } }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto flex min-h-[100dvh] w-full flex-col items-center justify-center px-8 py-16 sm:px-14 md:px-20 text-center"
          >
            <div className="relative flex w-full max-w-4xl flex-col items-center space-y-6">
              {/* Lord Ganesha + Animated Diyas */}
              <div className="flex items-center justify-center gap-4 sm:gap-8">
                <img
                  src={WEDDING_ASSETS.gifs.diyaAnimated}
                  alt=""
                  className="h-12 w-12 sm:h-14 sm:w-14 object-contain"
                />
                <div className="relative flex h-24 w-24 sm:h-32 sm:w-32 items-center justify-center rounded-full border-2 border-gold/70 bg-background/80 p-2.5 shadow-[0_0_35px_rgba(201,154,59,0.28)]">
                  <img
                    src={WEDDING_ASSETS.images.lordGaneshaIcon}
                    alt="Lord Ganesha"
                    className="h-full w-full object-contain"
                  />
                </div>
                <img
                  src={WEDDING_ASSETS.gifs.diyaAnimated}
                  alt=""
                  className="h-12 w-12 sm:h-14 sm:w-14 object-contain"
                />
              </div>

              {/* Sacred Sanskrit Shlok */}
              <div className="space-y-2">
                <h1
                  className="font-serif text-3xl sm:text-4xl md:text-5xl font-semibold leading-relaxed text-sindoor-deep"
                  style={{ letterSpacing: "0.02em" }}
                >
                  वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।
                  <br />
                  निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥
                </h1>
              </div>

              <p className="max-w-2xl font-serif text-base sm:text-lg md:text-xl italic leading-relaxed text-muted">
                &ldquo;O Lord Ganesha, of curved trunk, mighty form, and the brilliance of a
                crore suns, please remove all obstacles from our endeavors always.&rdquo;
              </p>

              {/* Continue to Card */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleEnterCard}
                  className="inline-flex items-center gap-2 rounded-full border border-gold bg-gradient-to-r from-sindoor-deep via-sindoor to-sindoor-deep px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-gold-light shadow-md transition hover:brightness-110 cursor-pointer"
                >
                  View Invitation
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.section>
        ) : (
          /* Full-page Patrika Content (full width inside border) */
          <div
            key="patrika-card"
            className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-between px-8 py-14 sm:px-14 sm:py-16 md:px-20 md:py-20 text-center"
          >
            {/* 1. Top Sacred Header: Hanging Bells + Lord Ganesha + Invocation */}
            <motion.header
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="w-full space-y-3"
            >
              <div className="flex items-start justify-center gap-8 sm:gap-16">
                <HangingBell className="opacity-85" />
                <div className="flex flex-col items-center">
                  <img
                    src={WEDDING_ASSETS.images.lordGaneshaIcon}
                    alt="Lord Ganesha"
                    className="h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-md"
                  />
                </div>
                <HangingBell className="opacity-85" />
              </div>

              <p className="font-serif text-sm sm:text-base md:text-lg tracking-[0.14em] uppercase text-sindoor/90">
                || Shri Ganeshaya Namah ||
              </p>

              <p
                className="mx-auto max-w-4xl pt-1 font-serif text-base sm:text-lg md:text-xl font-medium text-sindoor-deep/90"
                style={{ letterSpacing: "0.02em" }}
              >
                मंगलम् भगवान् विष्णुः मंगलम् गरुडध्वजः।
                <br />
                मंगलम् पुण्डरीकाक्षः मंगलायतनो हरिः॥
              </p>

              <p className="mx-auto max-w-4xl pt-1 font-serif text-base sm:text-lg md:text-xl italic text-muted">
                Warm Greetings! By the grace of the Almighty and our elders, we
                joyfully invite you to celebrate the auspicious wedding of our beloved
              </p>
            </motion.header>

            {/* 2. Bride & Groom Names (Two-Column Patrika Layout) */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15 }}
              className="my-10 grid w-full grid-cols-1 items-center gap-6 sm:grid-cols-[1fr_auto_1fr] sm:gap-8"
            >
              {/* Bride */}
              <div className="flex flex-col items-center space-y-2.5">
                {bride.photo && (
                  <div className="relative h-44 w-36 sm:h-52 sm:w-44 md:h-60 md:w-48 overflow-hidden rounded-t-[5.5rem] rounded-b-2xl border-2 border-gold bg-surface/60 p-1.5 shadow-[0_12px_32px_rgba(139,30,36,0.18)]">
                    <div className="h-full w-full overflow-hidden rounded-t-[5rem] rounded-b-xl border border-gold/50">
                      <img
                        src={bride.photo}
                        alt={bride.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}
                <p className="font-serif text-sm sm:text-base uppercase tracking-[0.2em] text-gold font-semibold">
                  Bride
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] xl:text-5xl whitespace-nowrap font-bold text-sindoor-deep">
                  {bride.fullName}
                </h1>
                {(bride.fatherName || bride.motherName) && (
                  <p className="text-sm sm:text-base md:text-lg text-muted">
                    Daughter of {bride.motherName} &amp; {bride.fatherName}
                  </p>
                )}
              </div>

              {/* Center Ornamental Weds (no solid background) */}
              <div className="mx-auto flex flex-col items-center justify-center gap-2 py-2">
                <span className="hidden sm:block h-10 w-px bg-gradient-to-b from-transparent via-gold to-gold/40" />
                <div className="flex items-center gap-2.5">
                  <span className="h-px w-6 sm:w-8 bg-gold/75" />
                  <span className="h-2 w-2 rotate-45 border border-gold bg-gold/25" />
                  <span className="font-serif text-2xl sm:text-3xl md:text-4xl italic font-semibold tracking-wide text-sindoor">
                    Weds
                  </span>
                  <span className="h-2 w-2 rotate-45 border border-gold bg-gold/25" />
                  <span className="h-px w-6 sm:w-8 bg-gold/75" />
                </div>
                <span className="hidden sm:block h-10 w-px bg-gradient-to-t from-transparent via-gold to-gold/40" />
              </div>

              {/* Groom */}
              <div className="flex flex-col items-center space-y-2.5">
                {groom.photo && (
                  <div className="relative h-44 w-36 sm:h-52 sm:w-44 md:h-60 md:w-48 overflow-hidden rounded-t-[5.5rem] rounded-b-2xl border-2 border-gold bg-surface/60 p-1.5 shadow-[0_12px_32px_rgba(139,30,36,0.18)]">
                    <div className="h-full w-full overflow-hidden rounded-t-[5rem] rounded-b-xl border border-gold/50">
                      <img
                        src={groom.photo}
                        alt={groom.fullName}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                )}
                <p className="font-serif text-sm sm:text-base uppercase tracking-[0.2em] text-gold font-semibold">
                  Groom
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-[2.75rem] xl:text-5xl whitespace-nowrap font-bold text-sindoor-deep">
                  {groom.fullName}
                </h2>
                {(groom.fatherName || groom.motherName) && (
                  <p className="text-sm sm:text-base md:text-lg text-muted">
                    Son of {groom.motherName} &amp; {groom.fatherName}
                  </p>
                )}
              </div>
            </motion.section>

            {/* 3. Auspicious Wedding Banner & Muhurat Date/Time */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.28 }}
              className="w-full space-y-4"
            >
              <div className="flex items-center justify-center gap-4">
                <span className="h-px w-12 sm:w-28 bg-gold/60" />
                <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-wide text-sindoor">
                  || Their Auspicious Wedding ||
                </h3>
                <span className="h-px w-12 sm:w-28 bg-gold/60" />
              </div>

              <p className="font-serif text-lg sm:text-xl md:text-2xl font-medium text-foreground">
                {formattedDate}
                {basicDetails.weddingTime ? ` • ${basicDetails.weddingTime}` : ""}
              </p>

              {/* Wedding Muhurat Countdown Timer */}
              <div className="pt-4 pb-2">
                <PheraCountdown
                  targetDate={basicDetails.weddingDate}
                  heading="Countdown to the Auspicious Muhurat"
                />
              </div>

              {/* Poetic English Verse */}
              <blockquote className="mx-auto max-w-4xl pt-3 font-serif text-base sm:text-lg md:text-xl italic leading-relaxed text-muted">
                Destined by grace, two hearts have found their way,
                <br />
                A sacred bond of love begins this auspicious day.
                <br />
                With elders&apos; blessings and cherished memories anew,
                <br />
                Our heartfelt invitation awaits the warmth of you!
              </blockquote>

              {/* Sacred Sanskrit Vivah Shlok */}
              <div className="mx-auto mt-6 w-full max-w-5xl rounded-xl border border-gold/55 bg-background/50 px-6 py-5 shadow-sm">
                <p
                  className="font-serif text-base sm:text-lg md:text-xl font-semibold leading-relaxed text-sindoor-deep"
                  style={{ letterSpacing: "0.02em" }}
                >
                  गृभ्णामि ते सौभगत्वाय हस्तं मया पत्या जरदष्टिर्यथासः।
                  <br />
                  सखा सप्तपदी भव, सखायौ सप्तापदा बभूव॥
                </p>
                <p className="mt-2 font-serif text-sm sm:text-base md:text-lg italic text-muted">
                  &ldquo;I take your hand in mine for lifelong harmony and fortune; with these seven sacred steps together, we become eternal companions.&rdquo;
                </p>
              </div>
            </motion.section>

            {/* 4. Two Framed Detail Boxes (Venue, Ceremonies) */}
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.4 }}
              className="my-10 grid w-full grid-cols-1 gap-5 md:grid-cols-2 text-center"
            >
              {/* Box 1: Wedding Venue */}
              <div className="flex flex-col items-center justify-between rounded-xl border border-gold/75 bg-background/55 p-6 sm:p-7 shadow-sm">
                <div className="space-y-2.5">
                  <p className="font-serif text-base sm:text-lg font-bold tracking-wider uppercase text-sindoor-deep">
                    ❖ Wedding Venue ❖
                  </p>
                  <MapPin className="mx-auto h-6 w-6 text-sindoor" />
                  <p className="font-serif text-lg sm:text-xl font-semibold text-foreground">
                    {basicDetails.weddingVenue}
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed text-muted">
                    {basicDetails.weddingAddress}
                  </p>
                </div>
                {basicDetails.googleMapsUrl && (
                  <a
                    href={basicDetails.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-block text-sm font-semibold text-sindoor underline underline-offset-4 hover:text-sindoor-deep"
                  >
                    View Location Map
                  </a>
                )}
              </div>

              {/* Box 2: Ceremonies */}
              <div className="flex flex-col items-center rounded-xl border border-gold/75 bg-background/55 p-6 sm:p-7 shadow-sm space-y-3">
                <p className="font-serif text-base sm:text-lg font-bold tracking-wider uppercase text-sindoor-deep">
                  ❖ Ceremonies ❖
                </p>
                <img
                  src={WEDDING_ASSETS.gifs.diyaAnimated}
                  alt=""
                  className="h-8 w-8 object-contain"
                />
                <ul className="space-y-2 text-sm sm:text-base text-muted">
                  {activeCeremonies.map((c) => (
                    <li key={c.id}>
                      <span className="font-semibold text-foreground">{c.name}</span>
                      {" — "}
                      {c.date}, {c.startTime}
                    </li>
                  ))}
                </ul>
              </div>

            </motion.section>

            {/* 5. Cherished Moments Photo Gallery */}
            {WEDDING_DATA.media?.gallery && WEDDING_DATA.media.gallery.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.45 }}
                className="w-full space-y-4 pb-6"
              >
                <div className="flex items-center justify-center gap-4">
                  <span className="h-px w-10 sm:w-24 bg-gold/60" />
                  <h3 className="font-serif text-xl sm:text-2xl md:text-3xl font-bold tracking-wide text-sindoor">
                    Cherished Moments
                  </h3>
                  <span className="h-px w-10 sm:w-24 bg-gold/60" />
                </div>

                <div className="-mx-8 sm:-mx-14 md:-mx-20 w-[calc(100%+4rem)] sm:w-[calc(100%+7rem)] md:w-[calc(100%+10rem)] overflow-hidden">
                  <DisintegratingGallery
                    images={WEDDING_DATA.media.gallery}
                    cardWidth={200}
                    cardHeight={260}
                    height={300}
                    gap={24}
                    speed={48}
                    manualScroll
                  />
                </div>
              </motion.section>
            )}

            {/* 6. Attendance Confirmation via WhatsApp */}
            {rsvp?.enabled && rsvp?.whatsappNumber && (
              <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.48 }}
                className="my-8 w-full max-w-2xl mx-auto rounded-2xl border border-gold/75 bg-gradient-to-b from-surface/80 to-background/60 px-6 py-7 sm:px-10 sm:py-8 text-center shadow-sm"
              >
                <div className="flex items-center justify-center gap-3 mb-3">
                  <span className="h-px w-8 sm:w-14 bg-gold/60" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
                  <span className="h-px w-8 sm:w-14 bg-gold/60" />
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-bold text-sindoor-deep">
                  तुम्ही आमच्या लग्नाला येणार आहात का?
                </h3>
                <p className="mt-2 text-sm sm:text-base text-muted">
                  तुमची उपस्थिती आमच्यासाठी खूप मोलाची आहे. कृपया WhatsApp वर कळवा!
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                  <a
                    href={`https://wa.me/${rsvp.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
                      `नमस्कार! ${bride.fullName} आणि ${groom.fullName} यांच्या लग्नसोहळ्याला आम्ही नक्कीच आनंदाने उपस्थित राहू!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-sindoor px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-sindoor-deep hover:shadow"
                  >
                    हो, आम्ही नक्की येणार!
                  </a>
                  <a
                    href={`https://wa.me/${rsvp.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
                      `नमस्कार! काही कारणास्तव आम्हाला लग्नाला प्रत्यक्ष येता येणार नाही, पण ${bride.fullName} आणि ${groom.fullName} यांना पुढील आयुष्यासाठी खूप खूप शुभेच्छा आणि आशीर्वाद!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-gold bg-background/80 px-6 py-2.5 text-sm font-semibold text-sindoor-deep transition-all hover:bg-surface"
                  >
                    मनापासून शुभेच्छा!
                  </a>
                </div>
              </motion.section>
            )}

            {/* 7. Bottom Hosts & Warm Note */}
            <motion.footer
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.5 }}
              className="grid w-full grid-cols-1 items-end gap-6 border-t border-gold/40 pt-6 sm:grid-cols-2 text-center sm:text-left"
            >
              <div className="space-y-1.5">
                <p className="font-serif text-sm sm:text-base font-bold uppercase tracking-widest text-sindoor">
                  With Warm Regards
                </p>
                <p className="text-sm sm:text-base leading-relaxed text-muted">
                  {allFamilyHosts.length > 0
                    ? `${allFamilyHosts.join(", ")}, and all family members & dear friends.`
                    : "Both families, elders, relatives & dear friends."}
                </p>
              </div>

              <div className="space-y-1.5 sm:text-right">
                <p
                  className="font-serif text-sm sm:text-base font-medium text-sindoor"
                  style={{ letterSpacing: "0.02em" }}
                >
                  शुभं भवतु कल्याणम् आरोग्यं धनसम्पदः॥
                </p>
                <p className="font-serif text-base sm:text-lg italic text-sindoor-deep">
                  &ldquo;Your presence is the greatest blessing of all!&rdquo;
                </p>
                {additionalInformation?.weddingHashtag && (
                  <p className="text-sm font-semibold tracking-wider text-gold">
                    {additionalInformation.weddingHashtag}
                  </p>
                )}
              </div>
            </motion.footer>
          </div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
