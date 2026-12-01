"use client";

import { useEffect, useRef } from "react";

const STEP = 24;
const RADIUS = 170;
const TRAIL = 10; // points in the liquid tail
const IDLE_MS = 120; // pointer counts as "moving" for this long after the last event

/**
 * Fixed page background: CSS dashed lines + canvas dots.
 * While the mouse moves, a spring-driven trail of glow flows behind it; dots under it swell, turn accent,
 * get pushed aside and ripple. Stationary mouse = no glow (it fades out).
 */
export function DotGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const base = document.createElement("canvas"); // static dot grid, redrawn on resize/theme
    const bctx = base.getContext("2d")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let w = 0;
    let h = 0;
    let dpr = 1;
    let dot = "";
    let accent = "";
    let frame = 0;
    let last = 0;
    let energy = 0; // 0..1, glow strength; only rises while moving
    let lastMove = -Infinity;
    const ptr = { x: 0, y: 0, on: false };
    const trail = Array.from({ length: TRAIL }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      dot = cs.getPropertyValue("--grid-dot").trim();
      accent = cs.getPropertyValue("--accent").trim();
    };

    const drawBase = () => {
      base.width = w * dpr;
      base.height = h * dpr;
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.fillStyle = dot;
      for (let y = 0; y <= h; y += STEP)
        for (let x = 0; x <= w; x += STEP) {
          bctx.beginPath();
          bctx.arc(x, y, 1.2, 0, Math.PI * 2);
          bctx.fill();
        }
    };

    const draw = (t: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (energy < 0.003) return;

      // bounding box of the trail: only these dots are redrawn
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const p of trail) {
        x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y);
        x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
      }
      x0 = Math.max(0, Math.floor((x0 - RADIUS) / STEP) * STEP);
      y0 = Math.max(0, Math.floor((y0 - RADIUS) / STEP) * STEP);
      x1 = Math.min(w, x1 + RADIUS);
      y1 = Math.min(h, y1 + RADIUS);
      ctx.clearRect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);

      // glow: a smear of soft radial blobs along the tail, head brightest
      for (let i = TRAIL - 1; i >= 0; i--) {
        const p = trail[i];
        const f = 1 - i / TRAIL;
        const r = RADIUS * (0.55 + 0.45 * f);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, hexA(accent, 0.05 * f * energy));
        g.addColorStop(1, hexA(accent, 0));
        ctx.fillStyle = g;
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      }

      const head = trail[0];
      const speed = Math.min(12, Math.hypot(head.vx, head.vy));
      for (let y = y0; y <= y1; y += STEP) {
        for (let x = x0; x <= x1; x += STEP) {
          let k = 0;
          for (let i = 0; i < TRAIL; i++) {
            const p = trail[i];
            const r = RADIUS * (0.55 + 0.45 * (1 - i / TRAIL));
            const d = Math.hypot(x - p.x, y - p.y);
            if (d < r) k = Math.max(k, (1 - d / r) ** 2 * (1 - i / (TRAIL * 1.4)));
          }
          k *= energy;
          let dx = 0, dy = 0;
          if (k > 0.01) {
            // pushed away from the head like water, plus a travelling ripple
            const hx = x - head.x, hy = y - head.y;
            const d = Math.hypot(hx, hy) || 1;
            const push = k * (speed * 0.5 + Math.sin(d * 0.06 - t * 0.008) * 1.5);
            dx = (hx / d) * push;
            dy = (hy / d) * push;
          }
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, 1.2 * (1 + 2 * k), 0, Math.PI * 2);
          ctx.fillStyle = k > 0.02 ? mix(dot, accent, Math.min(1, k * 1.3)) : dot;
          ctx.fill();
        }
      }
    };

    const tick = (t: number) => {
      const dt = Math.min(2, (t - (last || t - 16.7)) / 16.7); // frames at 60fps
      last = t;
      // spring chain: head chases the pointer, each point chases the one ahead -> flowing tail
      for (let i = 0; i < TRAIL; i++) {
        const p = trail[i];
        const tx = i === 0 ? ptr.x : trail[i - 1].x;
        const ty = i === 0 ? ptr.y : trail[i - 1].y;
        const k = i === 0 ? 0.09 : 0.32;
        const damp = Math.pow(i === 0 ? 0.8 : 0.58, dt);
        p.vx = (p.vx + (tx - p.x) * k * dt) * damp;
        p.vy = (p.vy + (ty - p.y) * k * dt) * damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      const moving = ptr.on && t - lastMove < IDLE_MS;
      const target = moving ? Math.min(1, 0.4 + Math.hypot(trail[0].vx, trail[0].vy) / 10) : 0;
      // rise quickly, ebb slowly
      energy += (target - energy) * (target > energy ? 0.12 : 0.045) * dt;
      draw(t);
      const restless = trail.some((p) => Math.abs(p.vx) + Math.abs(p.vy) > 0.05);
      if (energy > 0.003 || moving || restless) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        last = 0;
        energy = 0;
        draw(t);
      }
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      drawBase();
      draw(performance.now());
    };

    const onMove = (e: PointerEvent) => {
      if (reduced.matches || !fine.matches || e.pointerType !== "mouse") return;
      const over = !!(e.target as Element | null)?.closest?.("[data-no-glow]");
      if (energy < 0.01) {
        // glow was gone: start the trail at the pointer instead of flying in from its old spot
        for (const p of trail) Object.assign(p, { x: e.clientX, y: e.clientY, vx: 0, vy: 0 });
      }
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.on = !over;
      lastMove = performance.now();
      kick();
    };
    const onLeave = () => {
      ptr.on = false;
      kick();
    };

    readColors();
    resize();
    const mo = new MutationObserver(() => {
      readColors();
      drawBase();
      draw(performance.now());
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <div className="grid-lines absolute inset-0" />
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const hexA = (hex: string, a: number) => `rgba(${rgb(hex).join(",")},${a})`;
function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return `rgb(${r1 + (r2 - r1) * t},${g1 + (g2 - g1) * t},${b1 + (b2 - b1) * t})`;
}
