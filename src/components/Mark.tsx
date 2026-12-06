"use client";

import Link from "next/link";
import type { MouseEvent } from "react";

const easeOut = (x: number) => 1 - Math.pow(1 - x, 5); // fast start, long soft landing

/** Glide to the top: quick off the mark, easing in. Any wheel, touch or key from the visitor stops it. */
function glideTop() {
  const from = window.scrollY;
  if (from <= 0) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return window.scrollTo({ top: 0, behavior: "instant" });
  const dur = Math.min(1300, Math.max(500, from * 0.25));
  const start = performance.now();
  let raf = 0;
  const stop = () => {
    cancelAnimationFrame(raf);
    ["wheel", "touchstart", "keydown"].forEach((e) => window.removeEventListener(e, stop));
  };
  ["wheel", "touchstart", "keydown"].forEach((e) => window.addEventListener(e, stop, { passive: true }));
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    // "instant" so the page's CSS smooth scrolling doesn't fight each step
    window.scrollTo({ top: from * (1 - easeOut(p)), behavior: "instant" });
    if (p < 1) raf = requestAnimationFrame(frame);
    else stop();
  };
  raf = requestAnimationFrame(frame);
}

/** The [as] mark. The pixel letters round off on hover. On the home page it glides back to the top. */
export function Mark({ size = "sm" }: { size?: "sm" | "lg" }) {
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (window.location.pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (window.location.hash) history.replaceState(history.state, "", window.location.pathname + window.location.search);
    glideTop();
  };
  return (
    <Link href="/" className={`mark mark-${size}`} aria-label="Aryan Srivastava, home" onClick={onClick}>
      <span className="mark-b" aria-hidden="true">
        [
      </span>
      <span className="mark-as" aria-hidden="true">
        as
      </span>
      <span className="mark-b" aria-hidden="true">
        ]
      </span>
    </Link>
  );
}
