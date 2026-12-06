"use client";

import { useEffect, useRef } from "react";
import { useCanvas } from "./useCanvas";

/*
 * One SitBack run as a live diagram. Illustrative only: the transporters are
 * placeholder codes and the numbers are made up. It shows the shape of the
 * real thing: parallel rounds, a weighted ranking, and a person who approves.
 */

const IDS = ["T-01", "T-02", "T-03", "T-04"] as const;
type Id = (typeof IDS)[number];

const OPENING: Record<Id, number> = { "T-01": 48000, "T-02": 52500, "T-03": 45000, "T-04": 50000 };

/** Each round: what the agent asks, and each reply (null = dropped out). */
const ROUNDS: { ask: string; replies: Partial<Record<Id, number | null>> }[] = [
  { ask: "Can you do ₹41,000?", replies: { "T-01": 46500, "T-02": 49000, "T-03": 44000, "T-04": 50000 } },
  { ask: "Best on the table is ₹44,000", replies: { "T-01": 44500, "T-02": null, "T-03": 43200, "T-04": 47500 } },
  { ask: "Final numbers, please", replies: { "T-01": 43800, "T-03": 43000, "T-04": 46000 } },
];

const SCORES: Partial<Record<Id, number>> = { "T-01": 0.86, "T-03": 0.81, "T-04": 0.64 };
const WINNER: Id = "T-01";

const OPEN_T = 1.2;
const ROUND_T = 2.6;
const SCORE_AT = OPEN_T + ROUNDS.length * ROUND_T;
const LOOP = SCORE_AT + 5.5;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

function stateAt(t: number) {
  const quote = { ...OPENING } as Record<Id, number>;
  const prev: Partial<Record<Id, number>> = {};
  const out = new Set<Id>();
  for (let r = 0; r < ROUNDS.length; r++) {
    const start = OPEN_T + r * ROUND_T;
    IDS.forEach((id, k) => {
      const reply = ROUNDS[r].replies[id];
      if (reply === undefined) return;
      const back = start + 1.1 + k * 0.18 + 0.6; // reply lands
      if (t >= back) {
        if (reply === null) out.add(id);
        else if (reply !== quote[id]) {
          prev[id] = quote[id];
          quote[id] = reply;
        }
      }
    });
  }
  return { quote, prev, out };
}

export function FigSitback() {
  const offset = useRef(0);
  const lastT = useRef(0);

  useEffect(() => {
    const restart = () => {
      offset.current = lastT.current;
    };
    window.addEventListener("sitback-run", restart);
    return () => window.removeEventListener("sitback-run", restart);
  }, []);

  const ref = useCanvas(({ ctx, w, h, t: raw, c, still }) => {
    lastT.current = raw;
    const t = still ? LOOP - 0.1 : (raw - offset.current) % LOOP;
    const fs = Math.max(10, Math.min(14, w * 0.021));
    const font = (s: number, weight = 400) => `${weight} ${s}px ${c.font}`;

    // Dot grid.
    ctx.fillStyle = c.soft;
    for (let y = 10; y < h; y += 16) for (let x = 10; x < w; x += 16) ctx.fillRect(x, y, 1, 1);

    const { quote, prev, out } = stateAt(t);
    const scoring = t >= SCORE_AT;
    const done = t >= SCORE_AT + 1.6;

    // Narrow screens: wider boxes, scores drawn under them instead of beside.
    const compact = w < 560;
    const ax = w * (compact ? 0.14 : 0.15);
    const ay = h * 0.5;
    const ah = w * (compact ? 0.12 : 0.08);
    const bw = w * (compact ? 0.46 : 0.25);
    const bh = h * 0.13;
    const bx = w * 0.5;
    const kx = w * (compact ? 0.38 : 0.36);
    const rows = IDS.map((_, i) => h * (0.2 + i * 0.2));

    // Wires.
    ctx.lineWidth = 1;
    IDS.forEach((id, i) => {
      ctx.strokeStyle = out.has(id) ? c.soft : c.ink;
      ctx.globalAlpha = out.has(id) ? 1 : 0.55;
      ctx.setLineDash(out.has(id) ? [2, 4] : [4, 3]);
      ctx.beginPath();
      ctx.moveTo(ax + ah, ay);
      ctx.bezierCurveTo(kx, ay, kx, rows[i], bx, rows[i]);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Packets for the current round: ask goes out, replies come back.
    const r = Math.floor((t - OPEN_T) / ROUND_T);
    if (!scoring && r >= 0 && r < ROUNDS.length) {
      const local = t - OPEN_T - r * ROUND_T;
      IDS.forEach((id, i) => {
        const reply = ROUNDS[r].replies[id];
        if (reply === undefined) return;
        const bez = (u: number) => {
          const p0 = [ax + ah, ay];
          const p1 = [kx, ay];
          const p2 = [kx, rows[i]];
          const p3 = [bx, rows[i]];
          const m = 1 - u;
          return [0, 1].map(
            (k) => m * m * m * p0[k] + 3 * m * m * u * p1[k] + 3 * m * u * u * p2[k] + u * u * u * p3[k],
          );
        };
        const outU = ease(local / 0.8);
        if (local < 0.85) {
          const [x, y] = bez(outU);
          ctx.fillStyle = c.ink;
          ctx.fillRect(x - 3, y - 3, 6, 6);
        }
        const backStart = 1.1 + i * 0.18;
        const bu = (local - backStart) / 0.6;
        if (bu > 0 && bu < 1) {
          const [x, y] = bez(1 - ease(bu));
          ctx.fillStyle = reply === null ? c.dim : c.hl;
          ctx.strokeStyle = c.ink;
          ctx.fillRect(x - 4, y - 4, 8, 8);
          ctx.strokeRect(x - 4, y - 4, 8, 8);
        }
      });
    }

    // Agent node.
    ctx.fillStyle = c.bg;
    ctx.strokeStyle = c.ink;
    ctx.fillRect(ax - ah, ay - bh * 0.6, ah * 2, bh * 1.2);
    ctx.strokeRect(ax - ah + 0.5, ay - bh * 0.6 + 0.5, ah * 2, bh * 1.2);
    ctx.fillStyle = c.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = font(fs, 500);
    ctx.fillText("sitback", ax, ay - fs * 0.6);
    ctx.font = font(fs * 0.8);
    ctx.fillStyle = c.dim;
    ctx.fillText("agent", ax, ay + fs * 0.7);

    // Transporters.
    IDS.forEach((id, i) => {
      const y = rows[i];
      const isOut = out.has(id);
      const win = done && id === WINNER;
      ctx.fillStyle = win ? c.hl : c.bg;
      ctx.fillRect(bx, y - bh / 2, bw, bh);
      ctx.strokeStyle = isOut ? c.soft : c.ink;
      ctx.strokeRect(bx + 0.5, y - bh / 2 + 0.5, bw, bh);
      ctx.textAlign = "left";
      ctx.font = font(fs, 500);
      const text = win ? c.onHl : c.ink;
      ctx.fillStyle = isOut ? c.dim : text;
      ctx.fillText(id + (win ? " ★" : ""), bx + 10, y);
      ctx.textAlign = "right";
      ctx.font = font(fs);
      if (isOut) {
        ctx.fillText("out", bx + bw - 10, y);
      } else {
        ctx.fillText(rupees(quote[id]), bx + bw - 10, y - (prev[id] ? fs * 0.45 : 0));
        if (prev[id]) {
          ctx.font = font(fs * 0.75);
          ctx.fillStyle = win ? text : c.dim;
          const txt = rupees(prev[id]!);
          const tw = ctx.measureText(txt).width;
          const tx = bx + bw - 10;
          const ty = y + fs * 0.65;
          ctx.fillText(txt, tx, ty);
          ctx.fillRect(tx - tw, ty, tw, 1);
        }
      }

      // Scores grow out of the boxes once the rounds are done.
      const score = SCORES[id];
      if (scoring && score) {
        const g = ease((t - SCORE_AT) / 1.2);
        ctx.fillStyle = win ? c.ink : c.dim;
        if (compact) {
          ctx.fillRect(bx, y + bh / 2 + 3, bw * score * g, 3);
          return;
        }
        const maxW = w - (bx + bw) - 24;
        ctx.fillRect(bx + bw + 12, y - 3, maxW * score * g, 6);
        ctx.textAlign = "left";
        ctx.font = font(fs * 0.75);
        ctx.fillStyle = c.ink;
        if (g > 0.9) ctx.fillText(`score ${score.toFixed(2)}`, bx + bw + 12, y - fs * 0.9);
      }
    });

    // Header line: what's happening.
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = font(fs * 0.85, 500);
    ctx.fillStyle = c.ink;
    let head = "load posted · 12 t · mumbai → pune · 4 quotes in";
    if (!scoring && r >= 0 && r < ROUNDS.length) head = `round ${r + 1} of 3 · “${ROUNDS[r].ask}”`;
    if (scoring) head = "scoring · price 50% · reliability 30% · transit 20%";
    if (done) head = "recommend T-01 · +₹800, on-time guarantee, a day sooner";
    ctx.fillText(head, 14, fs * 1.8);

    ctx.font = font(fs * 0.75);
    ctx.fillStyle = c.dim;
    ctx.fillText(
      done ? "waiting for a person to approve" : "illustrative · made-up numbers",
      14,
      h - 12,
    );
  });

  return (
    <canvas
      ref={ref}
      className="fig-canvas"
      role="img"
      aria-label="Illustrative diagram of one SitBack run: the agent negotiates with four transporters over three rounds, T-02 drops out, and T-01 is recommended for a person to approve."
    />
  );
}
