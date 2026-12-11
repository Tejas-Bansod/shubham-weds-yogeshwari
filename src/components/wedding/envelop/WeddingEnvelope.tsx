"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { gsap } from "gsap";
import styles from "./WeddingEnvelope.module.css";
import { BG_FRAG, BG_VERT, PETAL_FRAG, PETAL_VERT } from "./shaders";
import { WEDDING_ASSETS } from "@/lib/assets";

const CARD_W = 520;
const CARD_H = 720;
const GOLD = "#f1c56b";

const SHOWER_FLOWERS = [
  WEDDING_ASSETS.images.marigoldIllustration,
  WEDDING_ASSETS.gifs.roseAnimated,
  WEDDING_ASSETS.gifs.blossomAnimated,
  WEDDING_ASSETS.gifs.lotusAnimated,
  WEDDING_ASSETS.images.redRose,
  WEDDING_ASSETS.gifs.sparklesAnimated,
] as const;

const FLOWER_PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.18;
  const dist = 70 + (i % 4) * 14; // Fly completely past the screen edges
  const size = 42 + (i % 5) * 14;
  return {
    id: i,
    src: SHOWER_FLOWERS[i % SHOWER_FLOWERS.length],
    tx: Math.cos(angle) * dist,
    ty: Math.sin(angle) * dist,
    rot: (i % 2 === 0 ? 1 : -1) * (180 + (i % 4) * 65),
    size,
    delay: (i % 5) * 0.04,
  };
});

export interface WeddingEnvelopeProps {
  groom?: string;
  bride?: string;
  date?: string;
  time?: string;
  venue?: string;
  address?: string;
  blessing?: string;
  mapUrl?: string;
  className?: string;
  /** Route to navigate to directly when the envelope opens. Defaults to "/card". */
  redirectTo?: string | null;
  /** Fired when the card has finished revealing. */
  onOpened?: () => void;
}

const DEFAULTS = {
  groom: "Aarav",
  bride: "Ananya",
  date: "Sunday, 14 February 2027",
  time: "7:00 PM onwards",
  venue: "The Grand Heritage Palace",
  address: "Udaipur, Rajasthan",
  blessing:
    "With the blessings of Shri Rajesh & Smt. Meera Sharma and Shri Vikram & Smt. Kavita Mehta",
};

/* ------------------------------------------------------------------ */
/* Small SVG ornaments                                                  */
/* ------------------------------------------------------------------ */

function Corner({ className }: { className: string }) {
  return (
    <svg className={`${styles.corner} ${className}`} viewBox="0 0 60 60" aria-hidden>
      <g fill="none" stroke="#c8962e" strokeWidth="1.6">
        <path d="M4 56 V16 Q4 4 16 4 H56" />
        <path d="M12 56 V22 Q12 12 22 12 H56" opacity=".6" />
        <circle cx="22" cy="22" r="5" />
        <circle cx="22" cy="22" r="1.5" fill="#c8962e" />
      </g>
    </svg>
  );
}

function Lotus() {
  return (
    <svg width="104" height="52" viewBox="0 0 120 60" aria-hidden>
      <g stroke="#c8962e" strokeWidth="1.4" fill="none">
        {[-60, -40, -20, 0, 20, 40, 60].map((a) => (
          <path
            key={a}
            d="M60 52 C48 38 50 16 60 6 C70 16 72 38 60 52Z"
            transform={`rotate(${a} 60 52)`}
            fill={a === 0 ? "#c8962e" : "none"}
            fillOpacity={0.3}
          />
        ))}
        <path d="M14 55H106" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Scene                                                                */
/* ------------------------------------------------------------------ */

function Scene(props: WeddingEnvelopeProps) {
  const { groom, bride, date, time, venue, address, blessing, mapUrl, redirectTo = "/card", onOpened } = {
    ...DEFAULTS,
    ...props,
  };
  const router = useRouter();

  const stageRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const envRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const topBlessingRef = useRef<HTMLDivElement>(null);
  const flowerShowerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const fx = useRef({ open: 0, spawn: 0 });
  const openedRef = useRef(false);
  const restScale = useRef(0.28);

  useEffect(() => {
    if (redirectTo) {
      router.prefetch(redirectTo);
    }
  }, [redirectTo, router]);

  /* ---------------- three.js: shader background + petals ---------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    } catch {
      return; // CSS gradient fallback stays visible
    }
    const small = window.innerWidth < 640;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
    renderer.autoClear = false;

    // background pass (full-screen quad)
    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUniforms = {
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
    };
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_VERT,
      fragmentShader: BG_FRAG,
      uniforms: bgUniforms,
      depthTest: false,
      depthWrite: false,
    });
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.frustumCulled = false;
    bgScene.add(bgMesh);

    // petals pass
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 50);
    cam.position.z = 8;

    const count = small ? 90 : 150;
    const pos = new Float32Array(count * 3);
    const data = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = -4 + Math.random() * 7;
      data[i * 4] = Math.random();
      data[i * 4 + 1] = 0.4 + Math.random() * 0.8;
      data[i * 4 + 2] = 0.6 + Math.random() * 0.9;
      data[i * 4 + 3] = Math.random();
    }
    const petalGeo = new THREE.BufferGeometry();
    petalGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    petalGeo.setAttribute("aData", new THREE.BufferAttribute(data, 4));
    const petalUniforms = {
      uTime: { value: 0 },
      uSpawn: { value: 0 },
      uPx: { value: renderer.getPixelRatio() },
    };
    const petalMat = new THREE.ShaderMaterial({
      vertexShader: PETAL_VERT,
      fragmentShader: PETAL_FRAG,
      uniforms: petalUniforms,
      transparent: true,
      depthWrite: false,
    });
    const petals = new THREE.Points(petalGeo, petalMat);
    petals.frustumCulled = false;
    scene.add(petals);

    const resize = () => {
      const w = Math.max(stage.clientWidth, 1);
      const h = Math.max(stage.clientHeight, 1);
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      bgUniforms.uRes.value.set(w, h);
      petalUniforms.uPx.value = renderer.getPixelRatio();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    const tick = (time: number) => {
      bgUniforms.uTime.value = time;
      bgUniforms.uOpen.value = fx.current.open;
      petalUniforms.uTime.value = time;
      petalUniforms.uSpawn.value = fx.current.spawn;

      renderer.clear();
      renderer.render(bgScene, bgCam);
      if (fx.current.spawn > 0) {
        renderer.clearDepth();
        renderer.render(scene, cam);
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      bgGeo.dispose();
      bgMat.dispose();
      petalGeo.dispose();
      petalMat.dispose();
      renderer.dispose();
    };
  }, []);

  /* ---------------- GSAP: intro + idle ---------------- */
  const layoutCard = useCallback(() => {
    if (openedRef.current) return;
    const env = envRef.current;
    const card = cardRef.current;
    if (!env || !card) return;
    restScale.current = (env.offsetHeight * 0.84) / CARD_H;
    gsap.set(card, { scale: restScale.current, x: 0, y: 0 });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const ctx = gsap.context(() => {
      gsap.set(gsap.utils.toArray<HTMLElement>("[data-rv]", stage), { opacity: 0, y: 18 });
      gsap.set(flapRef.current, { transformPerspective: 900, transformOrigin: "50% 0%" });
      gsap.set(sealRef.current, { xPercent: -50, yPercent: -50 });
      layoutCard();

      gsap.from(sceneRef.current, { opacity: 0, scale: 0.9, y: 30, duration: 1.2, ease: "power3.out" });
      gsap.from([topBlessingRef.current, hintRef.current], { opacity: 0, duration: 1, delay: 1.1 });
      gsap.to(envRef.current, { y: -8, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(sealRef.current, { scale: 1.07, duration: 1.1, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }, stage);

    // Subtle 3D tilt parallax while sealed
    const rxTo = gsap.quickTo(sceneRef.current, "rotationX", { duration: 0.5, ease: "power2.out" });
    const ryTo = gsap.quickTo(sceneRef.current, "rotationY", { duration: 0.5, ease: "power2.out" });
    gsap.set(sceneRef.current, { transformPerspective: 1200 });

    const onMove = (e: PointerEvent) => {
      if (openedRef.current) return;
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      ryTo(nx * 10);
      rxTo(-ny * 8);
    };
    stage.addEventListener("pointermove", onMove, { passive: true });

    const ro = new ResizeObserver(layoutCard);
    ro.observe(stage);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      ro.disconnect();
      ctx.revert();
    };
  }, [layoutCard]);

  /* ---------------- GSAP: the opening sequence ---------------- */
  const open = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;

    // Play envelope opening chime sound effect
    try {
      const sfx = new Audio(WEDDING_ASSETS.audio.magicChime);
      sfx.volume = 0.65;
      void sfx.play();
    } catch {
      // Ignore audio errors if blocked
    }

    const stage = stageRef.current!;
    const env = envRef.current!;
    const card = cardRef.current!;
    const flap = flapRef.current!;
    const seal = sealRef.current!;
    const hint = hintRef.current!;
    const sheen = sheenRef.current!;

    const moveParts = gsap.utils.toArray<HTMLElement>("[data-move]", env);
    const fadeParts = gsap.utils.toArray<HTMLElement>("[data-fade]", env);
    const rvs = gsap.utils.toArray<HTMLElement>("[data-rv]", card);

    gsap.killTweensOf([env, seal, hint]);
    gsap.to(sceneRef.current, { rotationX: 0, rotationY: 0, duration: 0.45, ease: "power2.out" });

    const finalScale = () =>
      Math.min(1.15, (stage.clientWidth * 0.92) / CARD_W, (stage.clientHeight * 0.9) / CARD_H);

    const cardH = CARD_H * restScale.current;
    const rise = cardH * 0.62;

    const tl = gsap.timeline({
      onComplete: () => {
        if (redirectTo) {
          onOpened?.();
          router.push(redirectTo);
          return;
        }
        gsap.to(card, { y: "-=6", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 });
        onOpened?.();
      },
    });

    // 1. seal cracks
    tl.to([hint, topBlessingRef.current], { opacity: 0, y: -8, duration: 0.25 }, 0)
      .to(env, { y: 0, duration: 0.35, ease: "power2.out" }, 0)
      .to(seal, { scale: 1.25, duration: 0.16, ease: "power2.out" }, 0)
      .to(seal, { scale: 0, rotation: 35, opacity: 0, duration: 0.3, ease: "back.in(2)" }, 0.16)
      .to(fx.current, { open: 1, duration: 1.8, ease: "power2.out" }, 0.25);

    // 2. flap swings open (hinged at top), drops behind the card mid-way
    tl.to(flap, { rotationX: -180, duration: 0.9, ease: "power2.inOut" }, 0.35)
      .set(flap, { zIndex: 1 }, 0.8);

    // 3. card slides up out of the pocket + petals & multi-flower shower burst
    tl.to(card, { y: -rise, duration: 0.75, ease: "power2.out" }, 0.85)
      .to(fx.current, { spawn: 1, duration: 1.6, ease: "none" }, 1.0);

    // Spread multiple types of animated flowers all the way off-screen across the fade transition
    const flowerNodes = gsap.utils.toArray<HTMLElement>("[data-flower]", rootRef.current);
    flowerNodes.forEach((node, idx) => {
      const cfg = FLOWER_PARTICLES[idx];
      if (!cfg) return;
      tl.fromTo(
        node,
        { x: 0, y: 0, scale: 0.35, rotation: 0, opacity: 0 },
        { opacity: 1, scale: 1.1, duration: 0.25, ease: "power1.out" },
        1.05 + cfg.delay
      ).to(
        node,
        {
          x: `${cfg.tx}vw`,
          y: `${cfg.ty}vh`,
          scale: 1.25,
          rotation: cfg.rot,
          duration: 1.15,
          ease: "power2.inOut",
        },
        1.1 + cfg.delay
      );
    });

    if (redirectTo) {
      // 4a. Direct page transition: card expands toward full-screen as envelope drops away, then opens /card
      const coverScale = Math.max(
        (stage.clientWidth / CARD_W) * 1.4,
        (stage.clientHeight / CARD_H) * 1.4,
        1.8
      );
      tl.set(card, { zIndex: 10 }, 1.45)
        .to(moveParts, { y: 180, duration: 0.65, ease: "power2.in", stagger: 0.03 }, 1.4)
        .to(fadeParts, { opacity: 0, duration: 0.55, ease: "power1.in", stagger: 0.03 }, 1.4)
        .to(
          card,
          {
            x: () => (gsap.getProperty(card, "x") as number) + centreDelta().dx,
            y: () => (gsap.getProperty(card, "y") as number) + centreDelta().dy,
            scale: coverScale,
            duration: 0.8,
            ease: "power3.inOut",
          },
          1.45
        )
        .to(stage, { opacity: 0, duration: 0.35, ease: "power1.out" }, 1.95);
    } else {
      // 4b. Standalone mode: card flies to center & reveals inner details
      tl.set(card, { zIndex: 10 }, 2.05)
        .to(
          card,
          {
            x: () => (gsap.getProperty(card, "x") as number) + centreDelta().dx,
            y: () => (gsap.getProperty(card, "y") as number) + centreDelta().dy,
            scale: finalScale,
            duration: 1.3,
            ease: "power3.inOut",
          },
          2.05
        )
        .to(moveParts, { y: 180, duration: 0.9, ease: "power2.in", stagger: 0.04 }, 2.05)
        .to(fadeParts, { opacity: 0, duration: 0.8, ease: "power1.in", stagger: 0.04 }, 2.1)
        .to(rvs, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" }, 2.9)
        .fromTo(sheen, { xPercent: -120 }, { xPercent: 120, duration: 1.4, ease: "power2.inOut" }, 3.2);
    }

    function centreDelta() {
      const cr = card.getBoundingClientRect();
      const sr = stage.getBoundingClientRect();
      return {
        dx: sr.left + sr.width / 2 - (cr.left + cr.width / 2),
        dy: sr.top + sr.height / 2 - (cr.top + cr.height / 2),
      };
    }
  }, [onOpened, redirectTo, router]);

  return (
    <div ref={rootRef} style={{ position: "relative", width: "100%", height: "100%" }}>
      <div className={styles.stage} ref={stageRef}>
        <canvas className={styles.canvas} ref={canvasRef} />
        <img src={WEDDING_ASSETS.images.marigoldIllustration} alt="" aria-hidden className={styles.stageMarigoldTL} />
        <img src={WEDDING_ASSETS.images.marigoldIllustration} alt="" aria-hidden className={styles.stageMarigoldTR} />

        <div className={styles.scene} ref={sceneRef}>
        <div className={styles.topBlessing} ref={topBlessingRef}>
          <img src={WEDDING_ASSETS.gifs.diyaAnimated} alt="" className={styles.topDiya} />
          <span className={styles.topBlessingText}>॥ श्री गणेशाय नमः ॥</span>
          <img src={WEDDING_ASSETS.gifs.diyaAnimated} alt="" className={styles.topDiya} />
        </div>

        <div
          className={styles.envelope}
          ref={envRef}
          onClick={open}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              open();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Open wedding invitation envelope"
        >
          <div className={styles.back} data-move data-fade />

          {/* invitation card (inside the envelope until opened) */}
          <div className={styles.card} ref={cardRef}>
            <div className={styles.frame} />
            <div className={styles.frame2} />
            <Corner className={styles.cTL} />
            <Corner className={styles.cTR} />
            <Corner className={styles.cBL} />
            <Corner className={styles.cBR} />

            <div className={styles.cardInner}>
              <div data-rv className={styles.cardTopMotif}>
                <img src={WEDDING_ASSETS.gifs.diyaAnimated} alt="" className={styles.cardDiya} />
                <img src={WEDDING_ASSETS.images.lordGaneshaIcon} alt="Lord Ganesha" className={styles.cardGanesh} />
                <img src={WEDDING_ASSETS.gifs.diyaAnimated} alt="" className={styles.cardDiya} />
              </div>
              <div data-rv className={styles.shloka}>
                ॥ श्री गणेशाय नमः ॥
              </div>
              <div data-rv>
                <Lotus />
              </div>
              <div data-rv className={styles.kicker}>
                Together with their families
              </div>

              <div className={styles.names}>
                <span data-rv className={styles.name}>{groom}</span>
                <span data-rv className={styles.amp}>&amp;</span>
                <span data-rv className={styles.name}>{bride}</span>
              </div>

              <div data-rv className={styles.invite}>
                joyfully invite you to celebrate their wedding
              </div>
              <div data-rv className={styles.divider}>
                <i />
              </div>

              <div data-rv>
                <div className={styles.date}>{date}</div>
                <div className={styles.time}>{time}</div>
              </div>

              <div data-rv>
                <div className={styles.venue}>{venue}</div>
                <div className={styles.address}>{address}</div>
                {mapUrl && (
                  <a className={styles.map} href={mapUrl} target="_blank" rel="noreferrer">
                    Get directions
                  </a>
                )}
              </div>

              <div data-rv className={styles.blessing}>{blessing}</div>
            </div>
            <div className={styles.sheen} ref={sheenRef} />
          </div>

          {/* envelope front pocket */}
          <div className={styles.pocket} data-move data-fade />
          <div className={styles.pocketBottom} data-move data-fade />
          <svg
            className={styles.stitch}
            viewBox="0 0 100 66"
            preserveAspectRatio="none"
            data-move
            data-fade
            aria-hidden
          >
            <g fill="none" stroke={GOLD} vectorEffect="non-scaling-stroke">
              <path d="M0 0 Q25 22 50 37 Q75 22 100 0" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
              <path d="M0 66 Q25 46 50 30 Q75 46 100 66" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
              <rect x="2.5" y="3" width="95" height="60" rx="2" strokeWidth="1.1" strokeDasharray="4 3" opacity=".75" vectorEffect="non-scaling-stroke" />
            </g>
          </svg>

          <div className={styles.pocketMotif} data-move data-fade>
            <img
              src={WEDDING_ASSETS.images.kalashFinial}
              alt=""
              className={styles.pocketKalash}
            />
            <div className={styles.pocketNames}>
              {groom} &amp; {bride}
            </div>
          </div>

          {/* flap: two faces so the inside shows once it opens */}
          <div className={styles.flap} ref={flapRef} data-move>
            <div className={`${styles.flapFace} ${styles.flapFront}`} data-fade>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <path d="M0,0 L100,0 L84,38 L68,68 L50,100 L32,68 L16,38 Z" fill="none" stroke={GOLD} strokeWidth="2.8" vectorEffect="non-scaling-stroke" />
                <path d="M10,5 L90,5 L77,36 L64,62 L50,86 L36,62 L23,36 Z" fill="none" stroke={GOLD} strokeWidth="1" strokeDasharray="4 3" opacity=".8" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className={styles.flapEmblem}>
                <div className={styles.ganeshBadge}>
                  <img src={WEDDING_ASSETS.images.lordGaneshaIcon} alt="Lord Ganesha" />
                </div>
                <span className={styles.flapTitle}>शुभ विवाह</span>
              </div>
            </div>
            <div className={`${styles.flapFace} ${styles.flapBack}`} data-fade>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <path d="M0,0 L100,0 L84,38 L68,68 L50,100 L32,68 L16,38 Z" fill="none" stroke={GOLD} strokeWidth="2.8" vectorEffect="non-scaling-stroke" />
                <path d="M10,5 L90,5 L77,36 L64,62 L50,86 L36,62 L23,36 Z" fill="none" stroke={GOLD} strokeWidth="1" strokeDasharray="4 3" opacity=".6" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </div>

          <button
            type="button"
            ref={sealRef}
            className={styles.seal}
            onClick={(e) => {
              e.stopPropagation();
              open();
            }}
            aria-label="Open the wedding invitation"
          >
            <img src={WEDDING_ASSETS.gifs.sparklesAnimated} alt="" className={styles.sealSparkle} />
            ॐ
          </button>
        </div>

        <div className={styles.hint} ref={hintRef}>
          Tap the seal to open • निमंत्रण खोलने के लिए टैप करें
        </div>
      </div>
      </div>

      <div className={styles.flowerShower} ref={flowerShowerRef} aria-hidden>
        {FLOWER_PARTICLES.map((f) => (
          <img
            key={f.id}
            data-flower
            src={f.src}
            alt=""
            className={styles.flowerItem}
            style={{ width: f.size, height: f.size }}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Public component (adds replay)                                       */
/* ------------------------------------------------------------------ */

export default function WeddingEnvelope(props: WeddingEnvelopeProps) {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);

  return (
    <div className={`${styles.root} ${props.className ?? ""}`}>
      <Scene
        key={run}
        {...props}
        onOpened={() => {
          setDone(true);
          props.onOpened?.();
        }}
      />
      {done && !props.redirectTo && (
        <button
          type="button"
          className={styles.replay}
          onClick={() => {
            setDone(false);
            setRun((r) => r + 1);
          }}
        >
          Replay
        </button>
      )}
    </div>
  );
}
