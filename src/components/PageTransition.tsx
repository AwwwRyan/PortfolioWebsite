"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { cover, pageNav, reveal } from "@/src/lib/veil";

/** Next keeps pages you've left in the DOM (hidden), so only accept a visible element. */
function visibleById(id: string) {
  for (const el of document.querySelectorAll<HTMLElement>(`[id="${CSS.escape(id)}"]`))
    if (el.getClientRects().length > 0) return el;
  return null;
}

/** Jump (not smooth-scroll) to the hash's section while the screen is still covered. */
function land(hash: string) {
  const el = hash && visibleById(hash);
  if (!el) return;
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - pad, behavior: "instant" });
}

/**
 * Page changes with ryansite's character dissolve: a link to another page covers the screen,
 * the new page loads underneath, then it dissolves. Same-page anchors, new tabs, files and
 * other sites keep their normal behaviour.
 */
export function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const pending = useRef<{ path: string; hash: string } | null>(null);

  const go = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      const dest = url.pathname + url.search + url.hash;
      const hash = decodeURIComponent(url.hash.slice(1));
      if (url.pathname === window.location.pathname) return router.push(dest);
      cover(() => {
        pending.current = { path: url.pathname, hash };
        router.push(dest, { scroll: !hash });
      });
    },
    [router],
  );

  // The new page has arrived: land on its section, give it a frame to paint, dissolve.
  useEffect(() => {
    const p = pending.current;
    if (!p || p.path !== pathname) return;
    pending.current = null;
    land(p.hash);
    const id = window.setTimeout(() => {
      land(p.hash);
      reveal();
    }, 60);
    return () => window.clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    pageNav.go = go;
    // Capture phase, so this runs before Next's own link handling.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest("a");
      const href = a?.getAttribute("href");
      if (!a || !href || href.startsWith("#") || a.hasAttribute("download")) return;
      if (a.target && a.target !== "_self") return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || /\.[a-z0-9]{2,4}$/i.test(url.pathname)) return;
      if (url.pathname === window.location.pathname) return; // same page: plain anchor scroll
      e.preventDefault();
      e.stopPropagation();
      go(href);
    };
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      pageNav.go = null;
    };
  }, [go]);

  return null;
}
