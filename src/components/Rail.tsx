"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const PAST = "border-color:var(--ink);color:var(--ink)";
const CURRENT = "border-color:var(--ink);background:var(--ink);color:var(--bg)";

/**
 * Drives the section line: each numbered section learns how much of it has
 * been read (--fill, 0..1), and its number is marked past or current.
 * The line and numbers themselves are drawn by the sections in CSS.
 *
 * The values go into a stylesheet of its own, never onto the sections: those
 * may still be hydrating, and React reports any attribute changed under it.
 */
export function Rail() {
  const pathname = usePathname();

  useEffect(() => {
    const sheet = new CSSStyleSheet();
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    let secs: { n: string; el: HTMLElement }[] = [];
    let last = "";
    const measure = () => {
      const line = window.innerHeight * 0.4;
      let css = "";
      for (const { n, el } of secs) {
        const r = el.getBoundingClientRect();
        const fill = Math.min(1, Math.max(0, (line - r.top) / (r.height || 1)));
        css += `.sec:has(> .rule[data-n="${n}"]){--fill:${fill.toFixed(4)}}`;
        if (fill >= 1) css += `.rule[data-n="${n}"] .rule-n{${PAST}}`;
        else if (fill > 0) css += `.rule[data-n="${n}"] .rule-n{${CURRENT}}`;
      }
      if (css !== last) sheet.replaceSync((last = css));
    };
    const scan = () => {
      // Previous pages can linger hidden in the DOM; only use visible ones.
      secs = [...document.querySelectorAll<HTMLElement>(".sec:has(> .rule)")]
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => ({ el, n: el.querySelector<HTMLElement>(":scope > .rule")?.dataset.n ?? "" }));
      measure();
    };
    scan();
    const t = window.setTimeout(scan, 400);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
    };
  }, [pathname]);

  return null;
}
