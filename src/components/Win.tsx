"use client";

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";

// Whichever window was touched last sits on top.
let top = 1;

const canMove = () =>
  window.matchMedia("(min-width: 761px) and (pointer: fine)").matches;

/** Past the edge the window still follows, but less and less. */
function band(over: number, size: number, k = 0.55) {
  return (over * size * k) / (size + k * Math.abs(over));
}

/**
 * A window: title bar with controls, body. On a desktop it can be dragged
 * around inside its section; let go past the edge and it springs back.
 * On touch screens and narrow layouts it stays put.
 */
export function Win({
  title,
  tools,
  children,
  className = "",
  label,
}: {
  title: string;
  tools?: ReactNode;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  const [shut, setShut] = useState(false);
  const [moved, setMoved] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Its size, for themes that print it (blueprint's dimension lines).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const b = e.borderBoxSize?.[0];
      const w = Math.round(b ? b.inlineSize : el.offsetWidth);
      const h = Math.round(b ? b.blockSize : el.offsetHeight);
      el.dataset.w = String(w);
      el.dataset.size = `${w} × ${h}`;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const place = (x: number, y: number, settle = false) => {
    const el = ref.current;
    if (!el) return;
    pos.current = { x, y };
    el.classList.toggle("is-settling", settle);
    el.style.translate = x || y ? `${x}px ${y}px` : "";
  };

  const raise = () => {
    if (ref.current) ref.current.style.zIndex = String(++top);
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button, a")) return;
    const el = ref.current;
    const box = el?.closest("section");
    if (!el || !box || !canMove()) return;
    e.preventDefault();
    raise();

    // Bounds: the section, measured from where the window would sit unmoved.
    const r = el.getBoundingClientRect();
    const s = box.getBoundingClientRect();
    const { x: ox, y: oy } = pos.current;
    const home = { l: r.left - ox, t: r.top - oy, r: r.right - ox, b: r.bottom - oy };
    const pad = 12;
    const lim = {
      x0: s.left + pad - home.l,
      x1: s.right - pad - home.r,
      y0: s.top + pad - home.t,
      y1: s.bottom - pad - home.b,
    };
    const fit = (v: number, lo: number, hi: number, size: number) =>
      v < lo ? lo + band(v - lo, size) : v > hi ? hi + band(v - hi, size) : v;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

    // Hold the window where it was grabbed, not by its corner.
    const sx = e.clientX - ox;
    const sy = e.clientY - oy;
    const bar = e.currentTarget;
    bar.setPointerCapture(e.pointerId);
    setDragging(true);

    const move = (ev: PointerEvent) => {
      place(
        fit(ev.clientX - sx, lim.x0, lim.x1, s.width),
        fit(ev.clientY - sy, lim.y0, lim.y1, s.height),
      );
    };
    const up = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      bar.removeEventListener("pointercancel", up);
      setDragging(false);
      const x = clamp(pos.current.x, Math.min(lim.x0, 0), Math.max(lim.x1, 0));
      const y = clamp(pos.current.y, Math.min(lim.y0, 0), Math.max(lim.y1, 0));
      place(x, y, x !== pos.current.x || y !== pos.current.y);
      setMoved(x !== 0 || y !== 0);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
    bar.addEventListener("pointercancel", up);
  };

  const reset = () => {
    place(0, 0, true);
    setMoved(false);
  };

  return (
    <figure
      ref={ref}
      className={`win ${className}${shut ? " is-shut" : ""}${dragging ? " is-dragging" : ""}`}
      aria-label={label}
      onPointerDown={raise}
    >
      <div className="win-bar" onPointerDown={onDown} onDoubleClick={reset}>
        <span className="win-ctl">
          <button
            type="button"
            className="win-dot win-dot-shut"
            onClick={() => setShut((v) => !v)}
            aria-label={shut ? "Expand window" : "Collapse window"}
            aria-expanded={!shut}
            title={shut ? "expand" : "collapse"}
          />
          <button
            type="button"
            className="win-dot win-dot-home"
            onClick={reset}
            disabled={!moved}
            aria-label="Put window back"
            title="put back"
          />
        </span>
        <span className="win-title">{title}</span>
        <span className="win-tools">{tools}</span>
      </div>
      <div className="win-body" hidden={shut}>
        {children}
      </div>
    </figure>
  );
}
