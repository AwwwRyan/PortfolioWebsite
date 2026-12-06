"use client";

import { useCanvas, type Colors } from "./useCanvas";

/*
 * SprintOps driven through its MCP server, as a live diagram. Illustrative: feature ids and the
 * sprint are placeholders, and the MCP server is the work in progress (content.ts: "Next up: MCP servers").
 * An assistant asks in plain words, the MCP server turns that into a tool call, and the sprint board moves.
 * The MCP server is the hero: biggest box, thick outline, hard shadow, accent stamp, pulse while it works.
 * Paced so each change can be followed: text types out, packets glide with a trail, highlights fade,
 * cards arc to their new column.
 */

const TOOLS = ["list_features", "update_feature", "create_sprint", "get_sprint"] as const;
type Tool = (typeof TOOLS)[number];
type Col = 0 | 1 | 2;
const COLS = ["planned", "qa", "done"];

const START: Record<string, Col> = { "F-01": 2, "F-02": 1, "F-03": 0, "F-04": 0, "F-05": 0 };
const IDS = Object.keys(START);

const STEPS: { ask: string; tool: Tool; call: string; reply: string; move?: [string, Col] }[] = [
  { ask: "what's in sprint 14?", tool: "list_features", call: "list_features({ sprint: 14 })", reply: "5 features · 1 in QA" },
  { ask: "move F-03 to QA", tool: "update_feature", call: 'update_feature({ id: "F-03", status: "qa" })', reply: "F-03 → qa", move: ["F-03", 1] },
  { ask: "F-02 passed QA", tool: "update_feature", call: 'update_feature({ id: "F-02", status: "done" })', reply: "F-02 → done", move: ["F-02", 2] },
  { ask: "plan sprint 15 for QA", tool: "create_sprint", call: 'create_sprint({ sprint: 15, owner: "qa" })', reply: "sprint 15 created" },
];

// Seconds. Within a step: the ask types out and travels to MCP, MCP picks a tool and calls the board,
// the board changes, an ack comes back, then the reply travels to the assistant and holds.
const INTRO = 1.2;
const STEP = 6;
const ASK_GO = 0.7; // ask packet leaves
const CALL_AT = 1.7; // MCP picks the tool
const SEND_AT = 2.1; // tool call leaves for the board
const HIT_AT = 3.1; // board changes
const MOVE_T = 1.1; // card glide
const ACK_AT = 3.6;
const REPLY_AT = 4.5;
const TRAVEL = 0.9; // packet trip
const END = INTRO + STEPS.length * STEP;
const LOOP = END + 3.2;
const CHAR_T = 0.028; // typing speed

type Rect = { x: number; y: number; w: number; h: number };

const clamp = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const smooth = (x: number) => {
  const v = clamp(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
/** 0 → 1 over `fade` seconds from `a`, then 1 → 0 over `fade` seconds ending at `b`. */
const window01 = (t: number, a: number, b: number, fade = 0.35) => Math.min(clamp((t - a) / fade), clamp((b - t) / fade));

/** Board columns after the first `k` steps. */
function columnsAfter(k: number) {
  const col = { ...START };
  STEPS.slice(0, k).forEach((s) => {
    if (s.move) col[s.move[0]] = s.move[1];
  });
  return col;
}

function box(ctx: CanvasRenderingContext2D, r: Rect, fill: string, stroke: string, width = 1) {
  ctx.fillStyle = fill;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.strokeRect(r.x + width / 2, r.y + width / 2, r.w - width, r.h - width);
}

/** A packet gliding from a to b, with a short fading trail behind it. */
function packet(ctx: CanvasRenderingContext2D, c: Colors, a: number[], b: number[], u: number, accent: boolean) {
  if (u <= 0 || u >= 1) return;
  const at = (v: number) => {
    const e = smooth(v);
    return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
  };
  const s = accent ? 9 : 6;
  for (let i = 3; i >= 0; i--) {
    const [x, y] = at(u - i * 0.035);
    ctx.globalAlpha = i === 0 ? 1 : 0.18 * (4 - i) * clamp(u * 6);
    ctx.fillStyle = accent ? c.hl : c.ink;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    if (i === 0 && accent) {
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(x - s / 2, y - s / 2, s, s);
    }
  }
  ctx.globalAlpha = 1;
}

export function FigRelease({ label }: { label: string }) {
  const ref = useCanvas(({ ctx, w, h, t: raw, c, still }) => {
    const t = still ? LOOP - 0.1 : raw % LOOP;
    const compact = h > w; // phones: stacked top to bottom
    const fs = Math.max(10, Math.min(14, compact ? w * 0.034 : w * 0.02));
    const font = (s: number, weight = 400) => `${weight} ${s}px ${c.font}`;

    // Dot grid.
    ctx.fillStyle = c.soft;
    for (let y = 10; y < h; y += 16) for (let x = 10; x < w; x += 16) ctx.fillRect(x, y, 1, 1);

    // Which step, and where in it.
    const k = Math.floor((t - INTRO) / STEP);
    const inStep = t >= INTRO && k < STEPS.length;
    const local = inStep ? t - INTRO - k * STEP : -1;
    const step = inStep ? STEPS[k] : null;
    const work = step ? window01(local, CALL_AT, REPLY_AT + 0.6) : 0; // MCP busy, 0..1

    // Layout.
    const A: Rect = compact
      ? { x: w * 0.27, y: h * 0.1, w: w * 0.46, h: h * 0.08 }
      : { x: w * 0.03, y: h * 0.42, w: w * 0.18, h: h * 0.16 };
    const M: Rect = compact
      ? { x: w * 0.08, y: h * 0.24, w: w * 0.8, h: h * 0.34 }
      : { x: w * 0.29, y: h * 0.17, w: w * 0.31, h: h * 0.64 };
    const B: Rect = compact
      ? { x: w * 0.04, y: h * 0.66, w: w * 0.92, h: h * 0.25 }
      : { x: w * 0.68, y: h * 0.17, w: w * 0.3, h: h * 0.64 };
    const mid = (r: Rect) => [r.x + r.w / 2, r.y + r.h / 2];
    const [a1, m1, m2, b1] = compact
      ? [[w / 2, A.y + A.h], [w / 2, M.y], [w / 2, M.y + M.h], [w / 2, B.y]]
      : [[A.x + A.w, mid(A)[1]], [M.x, mid(A)[1]], [M.x + M.w, mid(M)[1]], [B.x, mid(M)[1]]];

    // Wires: both run through MCP, drawn heavier than anything else; the dashes march while MCP works.
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = still ? 0 : -t * (8 + 14 * work);
    for (const [p, q] of [[a1, m1], [m2, b1]]) {
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // Packets.
    if (step) {
      packet(ctx, c, a1, m1, (local - ASK_GO) / TRAVEL, false); // ask
      packet(ctx, c, m2, b1, (local - SEND_AT) / (HIT_AT - SEND_AT), true); // tool call
      packet(ctx, c, b1, m2, (local - ACK_AT) / (REPLY_AT - ACK_AT - 0.1), false); // ack
      packet(ctx, c, m1, a1, (local - REPLY_AT) / TRAVEL, true); // reply
    }

    ctx.textBaseline = "middle";

    // Assistant: lights up briefly as the reply lands.
    const got = step ? window01(local, REPLY_AT + TRAVEL - 0.1, REPLY_AT + TRAVEL + 0.8, 0.25) : 0;
    box(ctx, A, c.bg, c.ink, 1 + got);
    ctx.textAlign = "center";
    ctx.fillStyle = c.ink;
    ctx.font = font(fs, 500);
    const [acx, acy] = mid(A);
    ctx.fillText("assistant", acx, compact ? acy : acy - fs * 0.6);
    if (!compact) {
      ctx.fillStyle = c.dim;
      ctx.font = font(fs * 0.8);
      ctx.fillText("AI · chat", acx, acy + fs * 0.7);
    }

    // MCP server: the hero. A pulse spreads from it while it works, fading in and out with the work.
    if (work > 0 && !still) {
      for (let i = 0; i < 2; i++) {
        const u = (((t * 0.8 + i * 0.5) % 1) + 1) % 1;
        const o = 4 + u * 18;
        ctx.globalAlpha = (1 - u) * work;
        ctx.strokeStyle = c.hl;
        ctx.lineWidth = 2;
        ctx.strokeRect(M.x - o, M.y - o, M.w + o * 2, M.h + o * 2);
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = c.ink;
    ctx.fillRect(M.x + 6, M.y + 6, M.w, M.h); // hard shadow
    box(ctx, M, c.bg, c.ink, 3);

    const pad = Math.max(10, M.w * 0.06);
    const stampH = fs * 2.4;
    ctx.font = font(fs * 1.5, 700);
    const stampW = ctx.measureText("MCP").width + fs * 1.2;
    ctx.fillStyle = c.hl;
    ctx.fillRect(M.x + pad, M.y + pad, stampW, stampH);
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(M.x + pad, M.y + pad, stampW, stampH);
    ctx.fillStyle = c.onHl;
    ctx.textAlign = "left";
    ctx.fillText("MCP", M.x + pad + fs * 0.6, M.y + pad + stampH / 2 + 1);
    ctx.fillStyle = c.ink;
    ctx.font = font(fs, 500);
    ctx.fillText("server", M.x + pad + stampW + fs * 0.6, M.y + pad + stampH / 2);
    // live light: breathes when idle, solid while working
    ctx.globalAlpha = still ? 1 : Math.max(work, 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3)));
    ctx.fillStyle = c.hl;
    ctx.fillRect(M.x + M.w - pad - 8, M.y + pad + stampH / 2 - 4, 8, 8);
    ctx.globalAlpha = 1;

    let y = M.y + pad + stampH + fs * 1.3;
    ctx.fillStyle = c.dim;
    ctx.font = font(fs * 0.85);
    ctx.fillText("sprintops · tools", M.x + pad, y);
    y += fs * 0.9;
    const rowH = Math.min(fs * 2.2, (M.y + M.h - pad - y) / TOOLS.length);
    const rowsTop = y;
    // The highlight glides from the last tool used to this step's tool, and fades with the work.
    if (step && work > 0) {
      const prevTool = STEPS[(k + STEPS.length - 1) % STEPS.length].tool;
      const from = TOOLS.indexOf(prevTool);
      const to = TOOLS.indexOf(step.tool);
      const ry = rowsTop + (from + (to - from) * smooth((local - CALL_AT) / 0.45)) * rowH;
      ctx.globalAlpha = work;
      ctx.fillStyle = c.hl;
      ctx.fillRect(M.x + pad - 4, ry + 2, M.w - pad * 2 + 8, rowH - 4);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(M.x + pad - 3.5, ry + 2.5, M.w - pad * 2 + 7, rowH - 5);
      ctx.globalAlpha = 1;
    }
    TOOLS.forEach((tool) => {
      const active = step?.tool === tool && work > 0.5;
      ctx.fillStyle = active ? c.onHl : c.dim;
      ctx.font = font(fs, active ? 600 : 400);
      ctx.fillText((active ? "> " : "  ") + tool, M.x + pad, y + rowH / 2);
      y += rowH;
    });

    // Sprint board.
    box(ctx, B, c.bg, c.ink);
    const bp = Math.max(8, B.w * 0.04);
    ctx.textAlign = "left";
    ctx.font = font(fs, 600);
    // "sprint 14" crossfades into "sprint 15 · new" when the last call lands.
    const fresh = smooth((t - (INTRO + 3 * STEP + HIT_AT)) / 0.6);
    ctx.fillStyle = c.ink;
    ctx.globalAlpha = 1 - fresh;
    ctx.fillText("sprint 14", B.x + bp, B.y + bp + fs * 0.6);
    ctx.globalAlpha = fresh;
    ctx.fillText("sprint 15 · new", B.x + bp, B.y + bp + fs * 0.6);
    ctx.globalAlpha = 1;
    const colW = (B.w - bp * 2) / 3;
    const top = B.y + bp + fs * 2.6;
    ctx.font = font(fs * 0.75);
    ctx.fillStyle = c.dim;
    COLS.forEach((name, i) => ctx.fillText(name, B.x + bp + i * colW, top));

    // Cards: glide (in an arc) to their new column when a move lands; the moved card glows, then cools.
    const done = inStep ? k + (local >= HIT_AT ? 1 : 0) : t >= END ? STEPS.length : 0;
    const lastHit = done > 0 ? INTRO + (done - 1) * STEP + HIT_AT : 0;
    const u = done > 0 ? smooth((t - lastHit) / MOVE_T) : 1;
    const cardH = Math.min(fs * 2, (B.y + B.h - bp - top - fs) / 4);
    const slots = (cols: Record<string, Col>) => {
      const n = [0, 0, 0];
      return Object.fromEntries(
        IDS.map((id) => {
          const ci = cols[id];
          return [id, [B.x + bp + ci * colW, top + fs * 0.9 + n[ci]++ * (cardH + 5)]];
        }),
      );
    };
    const before = slots(columnsAfter(Math.max(0, done - 1)));
    const after = slots(columnsAfter(done));
    const moved = done > 0 ? STEPS[done - 1].move?.[0] : undefined;
    // Read calls (no move) make every card glow once, softly.
    const read = step && !step.move ? Math.sin(clamp((local - HIT_AT) / 1.2) * Math.PI) * 0.8 : 0;
    const order = moved ? [...IDS.filter((id) => id !== moved), moved] : IDS; // moving card on top
    order.forEach((id) => {
      const x = before[id][0] + (after[id][0] - before[id][0]) * u;
      const lift = id === moved ? Math.sin(u * Math.PI) * cardH * 0.9 : 0;
      const cy = before[id][1] + (after[id][1] - before[id][1]) * u - lift;
      const heat = id === moved ? 1 - smooth((t - lastHit - MOVE_T) / 1.2) : read;
      ctx.fillStyle = c.bg;
      ctx.fillRect(x, cy, colW - 6, cardH);
      if (heat > 0) {
        ctx.globalAlpha = heat;
        ctx.fillStyle = c.hl;
        ctx.fillRect(x, cy, colW - 6, cardH);
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = heat > 0.5 ? 2 : 1;
      ctx.strokeRect(x + 0.5, cy + 0.5, colW - 7, cardH - 1);
      ctx.fillStyle = heat > 0.5 ? c.onHl : c.ink;
      ctx.font = font(fs * 0.85, 500);
      ctx.fillText(id, x + 6, cy + cardH / 2);
    });

    // Header: what's happening, typed out phase by phase.
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.font = font(fs * 0.85, 500);
    let head = "assistant connected · 4 tools";
    let since = t;
    let accent = false;
    if (step) {
      if (local < CALL_AT) {
        head = `assistant: “${step.ask}”`;
        since = local;
      } else if (local < REPLY_AT) {
        head = `mcp → ${step.call}`;
        since = local - CALL_AT;
        accent = true;
      } else {
        head = `ok · ${step.reply}`;
        since = local - REPLY_AT;
      }
    }
    if (t >= END) {
      head = "sprint planned from a chat, through MCP";
      since = t - END;
    }
    const shown = still ? head : head.slice(0, Math.floor(since / CHAR_T));
    ctx.fillStyle = accent ? c.hl : c.ink;
    ctx.fillText(shown, 14, fs * 1.8, w - 28);
    // typing caret
    if (!still && shown.length < head.length + 1 && Math.floor(t * 2.5) % 2 === 0) {
      const cx = 14 + Math.min(ctx.measureText(shown).width, w - 28) + 2;
      ctx.fillRect(cx, fs * 1.8 - fs * 0.75, fs * 0.5, fs * 0.9);
    }

    ctx.font = font(fs * 0.75);
    ctx.fillStyle = c.dim;
    ctx.fillText("illustrative · MCP server in progress", 14, h - 12);
  });

  return <canvas ref={ref} className="fig-canvas fig-tall" role="img" aria-label={label} />;
}
