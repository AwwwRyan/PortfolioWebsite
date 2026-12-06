/*
 * Ported from ryansite's page transition: the screen fills with flickering characters in soft blobs,
 * something changes underneath (here: the theme), then the characters dissolve. Browser only.
 */

const CHARS = "[]as01/\\<>+=*#%:.~";
const LEVELS = 8;
const COVER_MS = 480;
const REVEAL_MS = 560;
const CELL_W = 14;
const CELL_H = 20;

type Grid = {
  cols: number;
  rows: number;
  w: number;
  h: number;
  delay: Float32Array;
  seed: Uint16Array;
  atlas: HTMLCanvasElement;
  ink: string;
};

/** Smooth random field in 0..0.6, so cells turn over in blobs, not rows. */
function field(cols: number, rows: number) {
  const gx = 6;
  const gy = 4;
  const lattice = Array.from({ length: (gx + 1) * (gy + 1) }, () => Math.random());
  const s = (x: number) => x * x * (3 - 2 * x);
  const at = (x: number, y: number) => lattice[y * (gx + 1) + x];
  const out = new Float32Array(cols * rows);
  let lo = Infinity;
  let hi = -Infinity;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fx = (c / cols) * gx;
      const fy = (r / rows) * gy;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      const tx = s(fx - ix);
      const ty = s(fy - iy);
      const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * tx;
      const bot = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * tx;
      const v = top + (bot - top) * ty + (Math.random() - 0.5) * 0.1;
      out[r * cols + c] = v;
      lo = Math.min(lo, v);
      hi = Math.max(hi, v);
    }
  }
  for (let i = 0; i < out.length; i++) out[i] = ((out[i] - lo) / (hi - lo || 1)) * 0.6;
  return out;
}

function build(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): Grid {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = Math.ceil(w / CELL_W);
  const rows = Math.ceil(h / CELL_H);
  const root = getComputedStyle(document.documentElement);
  const ink = root.getPropertyValue("--ink").trim() || "#1d2c8c";
  const paper = root.getPropertyValue("--bg").trim() || "#eef0f7";
  const font = root.getPropertyValue("--font-martian").trim() || "monospace";

  // Every character at every brightness, drawn once, copied per cell.
  const atlas = document.createElement("canvas");
  atlas.width = Math.ceil(CELL_W * dpr) * CHARS.length;
  atlas.height = Math.ceil(CELL_H * dpr) * LEVELS;
  const a = atlas.getContext("2d")!;
  a.scale(dpr, dpr);
  a.font = `14px ${font}`;
  a.textAlign = "center";
  a.textBaseline = "middle";
  a.fillStyle = paper;
  for (let l = 0; l < LEVELS; l++) {
    a.globalAlpha = (l + 1) / LEVELS;
    for (let i = 0; i < CHARS.length; i++) a.fillText(CHARS[i], i * CELL_W + CELL_W / 2, l * CELL_H + CELL_H / 2);
  }

  const seed = new Uint16Array(cols * rows);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.floor(Math.random() * 65535);
  return { cols, rows, w, h, delay: field(cols, rows), seed, atlas, ink };
}

let canvas: HTMLCanvasElement | null = null;
let raf = 0;
// "covering" or "covered" between cover() and reveal(); the grid is kept so the reveal mirrors the cover.
let state: "idle" | "covering" | "covered" = "idle";
let grid: Grid | null = null;
let failsafe = 0;

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function play(ctx: CanvasRenderingContext2D, g: Grid, mode: "cover" | "reveal", done: () => void) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const span = 0.38;
  const dur = mode === "cover" ? COVER_MS : REVEAL_MS;
  const start = performance.now();
  const aw = Math.ceil(CELL_W * dpr);
  const ah = Math.ceil(CELL_H * dpr);

  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    ctx.clearRect(0, 0, g.w, g.h);
    ctx.fillStyle = g.ink;
    if (mode === "cover" && p >= 1) {
      ctx.fillRect(0, 0, g.w, g.h);
    } else {
      // Solid cells first, in one path.
      ctx.beginPath();
      for (let r = 0; r < g.rows; r++)
        for (let c = 0; c < g.cols; c++) {
          const u = Math.min(1, Math.max(0, (p - g.delay[r * g.cols + c]) / span));
          const fill = mode === "cover" ? u : 1 - u;
          if (fill > 0.55) ctx.rect(c * CELL_W, r * CELL_H, CELL_W + 0.5, CELL_H + 0.5);
        }
      ctx.fill();
      // Then the flickering characters at the edge of the blobs.
      const tick = Math.floor(now / 70);
      for (let r = 0; r < g.rows; r++)
        for (let c = 0; c < g.cols; c++) {
          const i = r * g.cols + c;
          const u = Math.min(1, Math.max(0, (p - g.delay[i]) / span));
          const fill = mode === "cover" ? u : 1 - u;
          if (fill <= 0.02 || fill >= 0.98) continue;
          if (fill <= 0.55) {
            ctx.globalAlpha = fill * 0.9;
            ctx.fillRect(c * CELL_W, r * CELL_H, CELL_W, CELL_H);
            ctx.globalAlpha = 1;
          }
          const ch = (g.seed[i] + tick) % CHARS.length;
          const lvl = Math.min(LEVELS - 1, Math.floor((1 - Math.abs(fill - 0.5) * 2) * LEVELS));
          ctx.drawImage(g.atlas, ch * aw, lvl * ah, aw, ah, c * CELL_W, r * CELL_H, CELL_W, CELL_H);
        }
    }
    if (p < 1) raf = requestAnimationFrame(frame);
    else done();
  };
  raf = requestAnimationFrame(frame);
}

/** Fill the screen with the current theme's ink, then call `done`. Calls `done` at once when it can't animate. */
export function cover(done: () => void) {
  if (state !== "idle" || reduced()) return done();
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "veil";
    canvas.setAttribute("aria-hidden", "true");
    document.body.append(canvas);
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return done();
  state = "covering";
  cancelAnimationFrame(raf);
  grid = build(canvas, ctx);
  canvas.classList.add("is-on");
  play(ctx, grid, "cover", () => {
    state = "covered";
    // Never leave the screen covered, whatever happens next.
    failsafe = window.setTimeout(reveal, 2500);
    done();
  });
}

/** Dissolve the cover to show what's underneath now. Does nothing unless covered. */
export function reveal() {
  const ctx = canvas?.getContext("2d");
  if (state !== "covered" || !canvas || !ctx || !grid) return;
  window.clearTimeout(failsafe);
  const c = canvas;
  const g = grid;
  state = "covering";
  play(ctx, g, "reveal", () => {
    ctx.clearRect(0, 0, g.w, g.h);
    c.classList.remove("is-on");
    state = "idle";
  });
}

/** Cover, run `swap` underneath (the theme toggle), dissolve. */
export function veil(swap: () => void) {
  cover(() => {
    swap();
    reveal();
  });
}

/** Set by <PageTransition>: navigate with the dissolve (the terminal's `open` uses it). */
export const pageNav: { go: null | ((href: string) => void) } = { go: null };
