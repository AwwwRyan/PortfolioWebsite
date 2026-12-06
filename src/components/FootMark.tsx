"use client";

import { useEffect, useRef } from "react";
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
import { FOOT_SHAPES } from "@/src/lib/footShapes";

/*
 * The big [as] in the footer, rebuilt from the pixel font's own grid, one
 * block per font pixel. Hovering lifts the blocks under the pointer like
 * keys. A click knocks the whole thing down: the blocks fall, pile up on
 * the floor, then fly back into place one by one. In the louder themes a
 * click turns it into that theme's shape instead (lib/footShapes.ts), which
 * holds for a moment and then turns back.
 */

const HOLD = 2000; // ms the shape stays before turning back

// Geist Pixel draws every glyph on a grid of 38 units per 1000.
const GRID = 0.038;

type Block = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lift: number; // hover offset, in pixels
  state: "home" | "fall" | "rest" | "back" | "held";
  delay: number; // frames to wait before flying
  from: { x: number; y: number };
  to: { x: number; y: number }; // where a flight ends
  blink: boolean; // part of the shape that blinks, like a cursor
  t: number;
};

export function FootMark() {
  const wrap = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = wrap.current;
    const canvas = cvs.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;

    let blocks: Block[] = [];
    let cell = 8;
    let w = 0;
    let h = 0;
    let floor = 0;
    let raf = 0;
    let running = false;
    let visible = false;
    let phase: "idle" | "fall" | "back" | "shape" = "idle";
    let settleAt = 0;
    let heldAt = 0;
    const ptr = { x: -1e4, y: -1e4, on: false };
    const still = reducedMotion();

    const colors = () => {
      const s = getComputedStyle(box);
      return { ink: s.color, hl: s.getPropertyValue("--hl").trim() || s.color };
    };
    let col = colors();

    const layout = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = parseFloat(getComputedStyle(box).fontSize);
      cell = size * GRID;
      // Snap the grid to whole device pixels so every block is the same size.
      cell = Math.max(3, Math.round(cell * dpr) / dpr);
      const em = cell / GRID;
      w = box.clientWidth;
      const rowsAbove = 20; // cap height and bracket tops, in grid units
      const rowsBelow = 4; // bracket tails
      const base = rowsAbove * cell;
      h = (rowsAbove + rowsBelow) * cell;
      floor = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Draw the text with its origin on the grid, then read one sample from
      // the middle of every grid cell.
      const font = getComputedStyle(document.documentElement).getPropertyValue("--font-pixel").trim();
      const off = document.createElement("canvas");
      off.width = Math.ceil(w);
      off.height = Math.ceil(h);
      const o = off.getContext("2d", { willReadFrequently: true })!;
      o.font = `${em}px ${font}, monospace`;
      o.fillText("[as]", 0, base);
      const data = o.getImageData(0, 0, off.width, off.height).data;
      const next: Block[] = [];
      const cols = Math.floor(off.width / cell);
      const rows = rowsAbove + rowsBelow;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = Math.floor((c + 0.5) * cell);
          const sy = Math.floor((r + 0.5) * cell);
          if (sy >= off.height || sx >= off.width) continue;
          if (data[(sy * off.width + sx) * 4 + 3] > 128) {
            const x = c * cell;
            const y = r * cell;
            next.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, lift: 0, state: "home", delay: 0, from: { x, y }, to: { x, y }, blink: false, t: 0 });
          }
        }
      }
      blocks = next;
      // Tell the footer where the drawn [as] sits, so the email under it can be centred on the letters.
      if (next.length) {
        const left = Math.min(...next.map((b) => b.hx));
        const right = Math.max(...next.map((b) => b.hx)) + cell;
        box.parentElement?.style.setProperty("--mark-l", `${left}px`);
        box.parentElement?.style.setProperty("--mark-w", `${right - left}px`);
      }
      phase = "idle";
      heldAt = 0;
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const g = Math.max(1, Math.round(cell * 0.08));
      const s = cell - g;
      ctx.fillStyle = col.ink;
      ctx.beginPath();
      const hot: Block[] = [];
      const blinkOff = heldAt > 0 && Math.floor((performance.now() - heldAt) / 530) % 2 === 1;
      for (const b of blocks) {
        if (blinkOff && b.blink) continue;
        if (b.lift < -0.5 || b.state === "held" || (b.state === "back" && b.delay <= 0)) hot.push(b);
        else ctx.rect(b.x, b.y + b.lift, s, s);
      }
      ctx.fill();
      if (hot.length) {
        ctx.fillStyle = col.hl;
        ctx.beginPath();
        for (const b of hot) ctx.rect(b.x, b.y + b.lift, s, s);
        ctx.fill();
      }
    };

    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = () => {
      let busy = ptr.on;
      const R = cell * 6;

      for (const b of blocks) {
        // Keys: blocks near the pointer lift, the rest settle back down.
        let target = 0;
        if (ptr.on && (b.state === "home" || b.state === "held")) {
          const d = Math.hypot(b.x + cell / 2 - ptr.x, b.y + cell / 2 - ptr.y);
          if (d < R) target = -cell * 0.9 * Math.cos(((d / R) * Math.PI) / 2);
        }
        b.lift += (target - b.lift) * 0.25;
        if (Math.abs(b.lift - target) > 0.1) busy = true;

        if (b.state === "fall") {
          busy = true;
          b.vy += cell * 0.09;
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.98;
          b.x = Math.min(w - cell, Math.max(0, b.x));
        } else if (b.state === "back") {
          busy = true;
          if (b.delay > 0) {
            b.delay--;
          } else {
            b.t = Math.min(1, b.t + 0.045);
            const k = ease(b.t);
            // An arc on the way home, so they fly rather than slide.
            const arc = Math.sin(b.t * Math.PI) * cell * 3;
            b.x = b.from.x + (b.to.x - b.from.x) * k;
            b.y = b.from.y + (b.to.y - b.from.y) * k - arc;
            if (b.t >= 1) {
              b.state = phase === "shape" ? "held" : "home";
              b.x = b.to.x;
              b.y = b.to.y;
            }
          }
        }
      }

      // Falling blocks land on a heap, column by column.
      if (phase === "fall") {
        const heap = new Map<number, number>();
        for (const b of blocks) {
          if (b.state !== "rest") continue;
          const c = Math.round(b.x / cell);
          heap.set(c, Math.min(heap.get(c) ?? floor, b.y));
        }
        for (const b of blocks) {
          if (b.state !== "fall") continue;
          let c = Math.round(b.x / cell);
          let top = heap.get(c) ?? floor;
          if (b.y + cell >= top) {
            // Like sand: slide off a tall stack onto a lower neighbour.
            for (let k = 0; k < 6; k++) {
              const l = heap.get(c - 1) ?? floor;
              const r = heap.get(c + 1) ?? floor;
              const lower = l > r ? -1 : 1;
              const next = lower < 0 ? l : r;
              const edge = (c + lower) * cell;
              if (next - top >= cell * 2 && edge >= 0 && edge <= w - cell) {
                c += lower;
                top = next;
              } else break;
            }
            b.state = "rest";
            b.x = c * cell;
            b.y = top - cell;
            b.vx = b.vy = 0;
            heap.set(c, b.y);
          }
        }
        if (blocks.every((b) => b.state === "rest") && !settleAt) settleAt = performance.now();
        if (settleAt && performance.now() - settleAt > 700) rebuild();
      }
      if (phase === "back" && blocks.every((b) => b.state === "home")) phase = "idle";
      if (phase === "shape" && !heldAt && blocks.every((b) => b.state === "held")) {
        heldAt = performance.now();
      }
      if (heldAt && performance.now() - heldAt > HOLD) unshape();

      draw();
      if (busy || phase !== "idle") {
        raf = requestAnimationFrame(step);
      } else {
        running = false;
      }
    };

    const rebuild = () => {
      phase = "back";
      settleAt = 0;
      // Bottom of the pile first, left to right, so it rebuilds like a print.
      const order = [...blocks].sort((a, b) => a.hy - b.hy || a.hx - b.hx);
      order.forEach((b, i) => {
        fly(b, b.hx, b.hy, Math.floor(i * 0.35));
      });
    };

    const fly = (b: Block, x: number, y: number, delay: number) => {
      b.state = "back";
      b.from = { x: b.x, y: b.y };
      b.to = { x, y };
      b.t = 0;
      b.delay = delay;
    };

    /** Fly every block to a cell of the theme's shape, centred on the mark. */
    const shape = (art: string[]) => {
      const cells: { x: number; y: number; blink: boolean }[] = [];
      const left = Math.min(...blocks.map((b) => b.hx));
      const right = Math.max(...blocks.map((b) => b.hx)) + cell;
      const x0 = Math.round(((left + right) / 2) / cell - art[0].length / 2) * cell;
      const y0 = Math.round(h / cell / 2 - art.length / 2) * cell;
      // Column by column, so blocks from the left of [as] land on the left.
      for (let c = 0; c < art[0].length; c++) {
        for (let r = 0; r < art.length; r++) {
          const ch = art[r][c];
          if (ch !== ".") cells.push({ x: x0 + c * cell, y: y0 + r * cell, blink: ch === "+" });
        }
      }
      if (!cells.length) return;
      phase = "shape";
      heldAt = 0;
      const order = [...blocks].sort((a, b) => a.hx - b.hx || a.hy - b.hy);
      order.forEach((b, i) => {
        // More blocks than cells: the spares double up, spread evenly.
        const to = cells[Math.floor((i * cells.length) / order.length)];
        b.lift = 0;
        b.blink = to.blink;
        fly(b, to.x, to.y, Math.floor(Math.random() * 12));
      });
    };

    const unshape = () => {
      phase = "back";
      heldAt = 0;
      for (const b of blocks) {
        b.blink = false;
        fly(b, b.hx, b.hy, Math.floor(Math.random() * 12));
      }
    };

    const knock = (x: number) => {
      if (phase === "shape" && heldAt) return unshape();
      if (phase !== "idle") return;
      const art = FOOT_SHAPES[document.documentElement.dataset.theme ?? ""];
      if (art) return shape(art);
      phase = "fall";
      settleAt = 0;
      for (const b of blocks) {
        b.state = "fall";
        b.lift = 0;
        const away = Math.sign(b.x - x) || 1;
        b.vx = away * (0.5 + Math.random() * 2.5);
        b.vy = -(Math.random() * cell * 0.6);
      }
    };

    const run = () => {
      if (still || running || !visible) return;
      running = true;
      raf = requestAnimationFrame(step);
    };

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ptr.x = e.clientX - r.left;
      ptr.y = e.clientY - r.top;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      local(e);
      ptr.on = true;
      run();
    };
    const onLeave = () => {
      ptr.on = false;
    };
    const onDown = (e: PointerEvent) => {
      local(e);
      knock(ptr.x);
      run();
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    const ro = new ResizeObserver(layout);
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    io.observe(box);
    const mo = new MutationObserver(() => {
      col = colors();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.fonts?.ready.then(layout);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <div ref={wrap} className="foot-big" aria-hidden="true">
      <canvas ref={cvs} className="foot-canvas" />
    </div>
  );
}
