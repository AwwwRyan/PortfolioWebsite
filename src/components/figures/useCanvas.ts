"use client";

import { useEffect, useRef } from "react";

/** Theme colours for canvas drawing, read from the CSS tokens (so both themes just work). */
export type Colors = {
  ink: string;
  dim: string;
  /** Faint lines and dots. */
  soft: string;
  hl: string;
  /** Text on a highlighted fill. */
  onHl: string;
  /** Box fill. */
  bg: string;
  font: string;
};

export type Frame = {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds since start. */
  t: number;
  c: Colors;
  /** Reduced motion: draw one finished frame. */
  still: boolean;
};

function readColors(): Colors {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return {
    ink: v("--ink"),
    dim: v("--ink-2"),
    soft: v("--soft"),
    hl: v("--hl"),
    onHl: v("--on-hl"),
    bg: v("--panel"),
    // next/font hashes family names, so read the real one from the variable.
    font: v("--font-martian") || "ui-monospace, monospace",
  };
}

/** Runs `draw` every frame while the canvas is on screen. Handles DPR, resizing, theme changes and reduced motion. */
export function useCanvas(draw: (f: Frame) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let colors = readColors();
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let clock = 0;

    const size = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const paint = (now: number) => {
      if (!still) clock += Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      drawRef.current({ ctx, w, h, t: clock, c: colors, still });
    };
    const loop = (now: number) => {
      paint(now);
      raf = visible && !still ? requestAnimationFrame(loop) : 0;
    };
    const repaint = () => {
      colors = readColors();
      paint(performance.now());
    };

    size();
    const ro = new ResizeObserver(() => {
      size();
      paint(performance.now());
    });
    ro.observe(canvas);
    // Only animate while on screen.
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);
    const mo = new MutationObserver(repaint);
    mo.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    // Fonts arrive late; repaint once they're in so canvas text is right.
    document.fonts?.ready.then(repaint);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return ref;
}

export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
