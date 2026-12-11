"use client";

import React, { useEffect, useRef } from "react";

/* ------------------------------------------------------------------ */
/*  DisintegratingGallery                                              */
/*  Infinite right -> left auto-scrolling gallery. Every image is      */
/*  split into small square "pixels" (cells). Cells near the RIGHT     */
/*  edge fly in from random positions and assemble into the image;     */
/*  cells near the LEFT edge break apart and scatter away randomly.    */
/*  Rendered on a single <canvas> for smooth performance.              */
/* ------------------------------------------------------------------ */

export interface DisintegratingGalleryProps {
  images: string[];
  /** scroll speed in px / second */
  speed?: number;
  /** size of each pixel cell in px */
  cellSize?: number;
  /** max distance (px) cells fly while integrating / disintegrating */
  scatter?: number;
  /** 0-1: how much of the width (per side) the effect covers */
  edge?: number;
  cardWidth?: number;
  cardHeight?: number;
  /** space between cards in px */
  gap?: number;
  /** change this number to restart the animation (Replay) */
  replayKey?: number;
  /** allow drag / touch / mouse-wheel / arrow-key scrolling */
  manualScroll?: boolean;
  className?: string;
  height?: number;
}

// deterministic seeded random so every pass looks identical per cell
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function DisintegratingGallery({
  images,
  speed = 40,
  cellSize = 8,
  scatter = 140,
  edge = 0.45,
  cardWidth = 280,
  cardHeight = 360,
  gap = 28,
  replayKey = 0,
  manualScroll = true,
  className = "",
  height = 520,
}: DisintegratingGalleryProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // keep latest settings in a ref so sliders update live without restarting
  const cfg = useRef({ speed, cellSize, scatter, edge, cardWidth, cardHeight, gap, manualScroll });
  cfg.current = { speed, cellSize, scatter, edge, cardWidth, cardHeight, gap, manualScroll };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let offset = 0;
    let last = performance.now();
    let visible = true;
    let disposed = false;

    // ---- load images -------------------------------------------------
    const loaded: (HTMLImageElement | HTMLCanvasElement)[] = [];
    let ready = 0;

    // gradient placeholder so the effect is still visible if an image fails
    // to load (blocked network, CSP in a preview sandbox, bad URL, ...)
    const placeholder = (i: number) => {
      const c = document.createElement("canvas");
      c.width = 560;
      c.height = 720;
      const g = c.getContext("2d")!;
      const hue = (i * 47 + 170) % 360;
      const grad = g.createLinearGradient(0, 0, 560, 720);
      grad.addColorStop(0, `hsl(${hue} 70% 55%)`);
      grad.addColorStop(1, `hsl(${(hue + 60) % 360} 70% 25%)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, 560, 720);
      return c;
    };

    images.forEach((src, i) => {
      const img = new Image();
      // NOTE: no crossOrigin needed - we only draw the image, never read pixels
      img.decoding = "async";
      img.onload = () => {
        if (disposed) return;
        loaded[i] = img;
        ready++;
        invalidate();
      };
      img.onerror = () => {
        if (disposed) return;
        console.warn("[DisintegratingGallery] image failed to load:", src);
        loaded[i] = placeholder(i);
        ready++;
        invalidate();
      };
      img.src = src;
    });

    // ---- per-image prepared data (cropped canvas + random per cell) --
    type Prepared = {
      tile: HTMLCanvasElement;
      cols: number;
      rows: number;
      r1: Float32Array;
      r2: Float32Array;
      r3: Float32Array;
    };
    let prepared: (Prepared | undefined)[] = [];
    let preparedKey = "";

    function invalidate() {
      preparedKey = "";
    }

    function prepare() {
      const { cardWidth: cw, cardHeight: ch, cellSize: cs } = cfg.current;
      const key = `${cw}|${ch}|${cs}|${ready}`;
      if (key === preparedKey) return;
      preparedKey = key;
      const dpr = window.devicePixelRatio || 1;
      prepared = images.map((_, idx) => {
        const img = loaded[idx];
        if (!img) return undefined;
        // object-fit: cover crop into an offscreen tile
        const tile = document.createElement("canvas");
        tile.width = Math.round(cw * dpr);
        tile.height = Math.round(ch * dpr);
        const t = tile.getContext("2d")!;
        const s = Math.max(tile.width / img.width, tile.height / img.height);
        const dw = img.width * s;
        const dh = img.height * s;
        t.drawImage(img, (tile.width - dw) / 2, (tile.height - dh) / 2, dw, dh);

        const cols = Math.ceil(cw / cs);
        const rows = Math.ceil(ch / cs);
        const n = cols * rows;
        const rnd = mulberry32(idx * 9973 + 17);
        const r1 = new Float32Array(n);
        const r2 = new Float32Array(n);
        const r3 = new Float32Array(n);
        for (let k = 0; k < n; k++) {
          r1[k] = rnd();
          r2[k] = rnd();
          r3[k] = rnd();
        }
        return { tile, cols, rows, r1, r2, r3 };
      });
    }

    // ---- sizing ------------------------------------------------------
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas!.clientWidth;
      const h = canvas!.clientHeight;
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      invalidate();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      last = performance.now();
    });
    io.observe(canvas);

    // ---- manual scrolling: drag, touch, wheel, arrow keys -------------
    let boost = 0; // extra momentum (px/s) on top of the auto speed
    let dragging = false;
    let lastX = 0;
    let lastMoveT = 0;
    let dragVel = 0;

    const onDown = (e: PointerEvent) => {
      if (!cfg.current.manualScroll) return;
      dragging = true;
      lastX = e.clientX;
      lastMoveT = performance.now();
      dragVel = 0;
      boost = 0;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      offset -= dx; // drag right -> content moves right
      const dtm = Math.max(1, now - lastMoveT) / 1000;
      dragVel = dragVel * 0.6 + (-dx / dtm) * 0.4; // smoothed velocity
      lastX = e.clientX;
      lastMoveT = now;
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      boost = clamp(dragVel, -3000, 3000) - cfg.current.speed; // flick momentum
      if (Math.abs(boost) < 1) boost = 0;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}
      canvas.style.cursor = cfg.current.manualScroll ? "grab" : "default";
      last = performance.now();
    };
    const onWheel = (e: WheelEvent) => {
      if (!cfg.current.manualScroll) return;
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      offset += d;
    };
    const onKey = (e: KeyboardEvent) => {
      if (!cfg.current.manualScroll) return;
      const step = cfg.current.cardWidth + cfg.current.gap;
      if (e.key === "ArrowRight") {
        offset += step;
        e.preventDefault();
      } else if (e.key === "ArrowLeft") {
        offset -= step;
        e.preventDefault();
      }
    };
    canvas.style.cursor = cfg.current.manualScroll ? "grab" : "default";
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("keydown", onKey);

    // ---- draw one frame ---------------------------------------------
    function frame(now: number) {
      if (disposed) return;
      raf = requestAnimationFrame(frame);
      if (!visible) return;

      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const { speed, cellSize: cs, scatter, edge, cardWidth: cw, cardHeight: ch, gap } = cfg.current;
      // auto-scroll pauses while dragging; flick momentum decays back to auto speed
      if (!dragging) {
        offset += (speed + boost) * dt;
        boost *= Math.exp(-dt * 3);
      }

      prepare();
      const W = canvas!.clientWidth;
      const H = canvas!.clientHeight;
      ctx!.clearRect(0, 0, W, H);
      if (!images.length) return;

      const dpr = window.devicePixelRatio || 1;
      const step = cw + gap;
      const edgeW = Math.max(1, W * edge * 0.5);
      const y0 = (H - ch) / 2;
      const first = Math.floor(offset / step);
      const shift = offset - first * step;
      const count = Math.ceil(W / step) + 2;

      for (let j = -1; j < count; j++) {
        const x0 = j * step - shift;
        if (x0 > W + scatter || x0 + cw < -scatter) continue;
        const idx = (((j + first) % images.length) + images.length) % images.length;
        const p = prepared[idx];
        if (!p) continue;

        // Fast & seamless path: draw intact card in one call when outside edge zones
        if (x0 >= edgeW && x0 + cw <= W - edgeW) {
          ctx!.globalAlpha = 1;
          ctx!.drawImage(p.tile, 0, 0, cw * dpr, ch * dpr, x0, y0, cw, ch);
          continue;
        }

        let lastAlpha = -1;
        for (let r = 0; r < p.rows; r++) {
          for (let c = 0; c < p.cols; c++) {
            const k = r * p.cols + c;
            const baseX = x0 + c * cs;
            const baseY = y0 + r * cs;
            const cx = baseX + cs / 2;

            // how deep into the left / right effect zone this cell is (0..1)
            const tL = clamp((edgeW - cx) / edgeW);
            const tR = clamp((cx - (W - edgeW)) / edgeW);
            const t = Math.max(tL, tR);

            let dx = 0;
            let dy = 0;
            let alpha = 1;
            let size = cs;

            if (t > 0) {
              // each cell starts / finishes at a different random moment
              let prog = clamp((t - p.r1[k] * 0.6) / 0.4);
              if (prog >= 1) continue;
              const e = prog * prog;
              const dir = tL > tR ? -1 : 1; // left: fly left, right: come from right
              dx = dir * e * scatter * (0.3 + p.r2[k] * 1.2);
              dy = (p.r3[k] - 0.5) * 2 * e * scatter * 0.55;
              alpha = 1 - prog * prog;
              size = cs * (1 - prog * 0.45);
              if (alpha < 0.02) continue;
            }

            if (alpha !== lastAlpha) {
              ctx!.globalAlpha = alpha;
              lastAlpha = alpha;
            }

            const sx = c * cs * dpr;
            const sy = r * cs * dpr;
            const sw = Math.min(cs, cw - c * cs) * dpr;
            const sh = Math.min(cs, ch - r * cs) * dpr;
            const off = (cs - size) / 2;
            const seamPad = t === 0 ? 0.6 : 0;
            ctx!.drawImage(
              p.tile,
              sx,
              sy,
              sw,
              sh,
              baseX + dx + off,
              baseY + dy + off,
              (sw / dpr) * (size / cs) + seamPad,
              (sh / dpr) * (size / cs) + seamPad
            );
          }
        }
        ctx!.globalAlpha = 1;
      }
    }
    raf = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKey);
    };
    // restart when images or replayKey change
  }, [images, replayKey]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      tabIndex={0}
      style={{
        width: "100%",
        height,
        display: "block",
        touchAction: "pan-y", // horizontal swipes scroll the gallery, vertical swipes still scroll the page
        outline: "none",
        userSelect: "none",
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Demo with live settings panel (Speed, Cell Size, Scatter, ...)     */
/*  Usage:  <DisintegratingGalleryDemo />                              */
/* ------------------------------------------------------------------ */

// Free-to-use Pexels photos (https://www.pexels.com/license/)
const pexels = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800&h=1000&fit=crop`;

const DEFAULT_IMAGES = [
  pexels(38739525), // forest with lush greenery and rocks
  pexels(733871), // misty snow-capped mountains and valley
  pexels(16840769), // sunset mountains with lamp post
  pexels(25858862), // lake and green hills with sun rays
  pexels(39662208), // lone pine tree in sunlit meadow
  pexels(1693453), // sunrays over green hills
  pexels(37466016), // lake in Ooty under cloudy sky
];

const SLIDERS = [
  { key: "speed", label: "Speed", min: 0, max: 200, step: 1 },
  { key: "cellSize", label: "Cell Size", min: 4, max: 40, step: 1 },
  { key: "scatter", label: "Scatter", min: 0, max: 400, step: 1 },
  { key: "edge", label: "Edge", min: 0.1, max: 1, step: 0.05 },
  { key: "cardWidth", label: "Card Width", min: 120, max: 500, step: 5 },
  { key: "cardHeight", label: "Card Height", min: 160, max: 500, step: 5 },
  { key: "gap", label: "Gap", min: 0, max: 100, step: 1 },
] as const;

export default function DisintegratingGalleryDemo() {
  const [s, setS] = React.useState({
    speed: 40,
    cellSize: 12,
    scatter: 140,
    edge: 0.45,
    cardWidth: 280,
    cardHeight: 360,
    gap: 28,
  });
  const [replay, setReplay] = React.useState(0);

  return (
    <div style={{ background: "#111", color: "#ddd", padding: 24, borderRadius: 16 }}>
      <div style={{ textAlign: "right", marginBottom: 8 }}>
        <button
          onClick={() => setReplay((n) => n + 1)}
          style={{ background: "#222", color: "#fff", border: "1px solid #333", borderRadius: 8, padding: "6px 12px", cursor: "pointer" }}
        >
          Replay
        </button>
      </div>

      <DisintegratingGallery images={DEFAULT_IMAGES} replayKey={replay} {...s} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 8, marginTop: 16, fontFamily: "monospace", fontSize: 13 }}>
        {SLIDERS.map(({ key, label, min, max, step }) => (
          <label key={key} style={{ display: "flex", justifyContent: "space-between", gap: 8, background: "#1a1a1a", padding: "8px 10px", borderRadius: 6 }}>
            <span>{label}</span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={s[key]}
              onChange={(e) => setS({ ...s, [key]: Number(e.target.value) })}
            />
            <span style={{ width: 40, textAlign: "right" }}>{s[key]}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
