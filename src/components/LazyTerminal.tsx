"use client";

import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";

const Terminal = lazy(() => import("./Terminal").then((m) => ({ default: m.Terminal })));

/**
 * Shows the server-rendered shell (children) and loads the real terminal on the visitor's first
 * move, tap, scroll or key, a Work link click, or straight away for a deep link (?cd= / ?open=).
 * Keeps the terminal's JS off the critical path so phones paint and respond fast.
 */
export function LazyTerminal({ children }: { children: ReactNode }) {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const go = () => setLoad(true);
    if (window.location.search) {
      const id = setTimeout(go, 0);
      return () => clearTimeout(id);
    }
    const events = ["pointermove", "pointerdown", "touchstart", "keydown", "scroll", "wheel", "focusin", "term:wake"];
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, go));
  }, []);

  return load ? <Suspense fallback={children}><Terminal /></Suspense> : children;
}
