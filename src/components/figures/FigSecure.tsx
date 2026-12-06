"use client";

import { useCanvas } from "./useCanvas";

/*
 * Secure Doc Converter: the file moves between tools inside the browser and
 * bounces off the edge of the device. The server is there, and never used.
 */

const STATIONS = ["merge", "compress", "convert"];
const LOOP = 7;

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function FigSecure() {
  const ref = useCanvas(({ ctx, w, h, t: raw, c, still }) => {
    const t = still ? 5.5 : raw % LOOP;
    const fs = Math.max(10, Math.min(13, w * 0.02));
    const font = (s: number, weight = 400) => `${weight} ${s}px ${c.font}`;

    ctx.fillStyle = c.soft;
    for (let y = 10; y < h; y += 16) for (let x = 10; x < w; x += 16) ctx.fillRect(x, y, 1, 1);

    // The device boundary.
    const dx = w * 0.05;
    const dy = h * 0.14;
    const dw = w * 0.62;
    const dh = h * 0.72;
    const edge = dx + dw;
    ctx.strokeStyle = c.ink;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(dx + 0.5, dy + 0.5, dw, dh);
    ctx.setLineDash([]);
    ctx.fillStyle = c.ink;
    ctx.font = font(fs * 0.85, 500);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("your device · in the browser", dx, dy - 8);

    // Stations.
    const sy = dy + dh * 0.62;
    const sx = STATIONS.map((_, i) => dx + dw * (0.2 + i * 0.3));
    STATIONS.forEach((s, i) => {
      const bw = dw * 0.24;
      ctx.fillStyle = c.bg;
      ctx.fillRect(sx[i] - bw / 2, sy - 16, bw, 32);
      ctx.strokeStyle = c.ink;
      ctx.strokeRect(sx[i] - bw / 2 + 0.5, sy - 15.5, bw, 32);
      ctx.fillStyle = c.ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = font(fs * 0.85);
      ctx.fillText(s, sx[i], sy);
    });

    // The server, outside, with a crossed-out wire.
    const vx = w * 0.84;
    const vy = h * 0.5;
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = c.ink;
    ctx.strokeRect(vx - w * 0.09 + 0.5, vy - 22.5, w * 0.18, 45);
    ctx.fillStyle = c.ink;
    ctx.font = font(fs * 0.85);
    ctx.fillText("server", vx, vy);
    ctx.setLineDash([2, 4]);
    ctx.beginPath();
    ctx.moveTo(edge + 6, vy);
    ctx.lineTo(vx - w * 0.09 - 6, vy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    const mx = (edge + vx - w * 0.09) / 2;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mx - 7, vy - 7);
    ctx.lineTo(mx + 7, vy + 7);
    ctx.moveTo(mx + 7, vy - 7);
    ctx.lineTo(mx - 7, vy + 7);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.font = font(fs * 0.75);
    ctx.fillText("no upload", mx, vy + 22);

    // The file's path: station to station, then a run at the edge and back.
    let fx: number;
    let fy: number;
    let flash = 0;
    if (t < 3.6) {
      const seg = Math.min(2, Math.floor(t / 1.2));
      const u = ease((t - seg * 1.2) / 1.2);
      const from = seg === 0 ? dx + dw * 0.04 : sx[seg - 1];
      fx = from + (sx[seg] - from) * u;
      fy = sy - 34 - Math.sin(u * Math.PI) * 26;
    } else if (t < 5) {
      const u = (t - 3.6) / 1.4;
      const out = u < 0.5 ? ease(u * 2) : 1 - ease((u - 0.5) * 2);
      fx = sx[2] + (edge - 14 - sx[2]) * out;
      fy = sy - 34 - out * (sy - 34 - vy);
      if (u > 0.42 && u < 0.62) flash = 1 - Math.abs(u - 0.52) / 0.1;
    } else {
      const u = ease((t - 5) / 2);
      fx = sx[2] + (dx + dw * 0.04 - sx[2]) * u;
      fy = sy - 34 - Math.sin(u * Math.PI) * 40;
    }

    if (flash > 0) {
      ctx.globalAlpha = flash;
      ctx.fillStyle = c.hl;
      ctx.fillRect(edge - 2, dy, 5, dh);
      ctx.globalAlpha = 1;
    }

    // The file icon.
    const iw = 26;
    const ih = 32;
    ctx.fillStyle = c.bg;
    ctx.strokeStyle = c.ink;
    ctx.beginPath();
    ctx.moveTo(fx - iw / 2, fy - ih / 2);
    ctx.lineTo(fx + iw / 2 - 8, fy - ih / 2);
    ctx.lineTo(fx + iw / 2, fy - ih / 2 + 8);
    ctx.lineTo(fx + iw / 2, fy + ih / 2);
    ctx.lineTo(fx - iw / 2, fy + ih / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.font = font(8, 500);
    ctx.fillText("pdf", fx, fy + 4);

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.font = font(fs * 0.75);
    ctx.fillStyle = c.dim;
    ctx.fillText("the file never crosses the line", dx, h - 12);
  });

  return (
    <canvas
      ref={ref}
      className="fig-canvas"
      role="img"
      aria-label="Diagram: a PDF moves between merge, compress and convert inside your browser, and never goes to a server."
    />
  );
}
