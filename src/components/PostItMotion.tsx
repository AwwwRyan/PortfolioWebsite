"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Post-its and stickers "slap on" the first time they scroll into view (staggered 80ms inside
 * [data-slap-group]); placed post-its sway with scroll speed via --sway. Items already on screen at
 * load are left alone so nothing above the fold flickers. Off with reduced motion.
 */
const done = new WeakSet<HTMLElement>();

export function PostItMotion() {
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sel = ".postit:not([data-noslap]), .sticker";
    // Web Animations only: no class or style changes, so React hydration never sees a difference.
    const hidden = new Map<HTMLElement, Animation>();
    const slap = (el: HTMLElement, delay: number) => {
      hidden.get(el)?.cancel();
      hidden.delete(el);
      done.add(el);
      el.animate(
        [
          { "--slap": "6deg", scale: 1.06, translate: "0 -12px", opacity: 0 },
          { "--slap": "0deg", scale: 1, translate: "0 0", opacity: 1 },
        ],
        { duration: 450, delay, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "backwards" },
      );
      if (el.classList.contains("postit"))
        el.animate([{ opacity: 0 }, { opacity: 1 }], { pseudoElement: "::before", duration: 200, delay: delay + 120, fill: "backwards" });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          const group = el.closest("[data-slap-group]");
          const i = group ? [...group.querySelectorAll(sel)].indexOf(el) : 0;
          slap(el, Math.max(0, i) * 80);
        }
      },
      // fire once the item is a fifth of the screen up from the bottom edge, so the slap is actually seen
      { threshold: 0.3, rootMargin: "0px 0px -20% 0px" },
    );
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      const r = el.getBoundingClientRect();
      // on screen now or already slapped: leave it as is
      if (done.has(el) || (r.bottom > 0 && r.top < innerHeight)) continue;
      hidden.set(el, el.animate([{ opacity: 0 }], { fill: "forwards" }));
      io.observe(el);
    }

    // Scroll sway: target follows scroll velocity (clamped to ±0.6deg), springs back when scrolling stops.
    const root = document.documentElement;
    let lastY = scrollY;
    let target = 0;
    let sway = 0;
    let vel = 0;
    let frame = 0;
    const tick = () => {
      target *= 0.85;
      vel = (vel + (target - sway) * 0.18) * 0.72;
      sway += vel;
      root.style.setProperty("--sway", `${sway.toFixed(3)}deg`);
      if (Math.abs(sway) > 0.005 || Math.abs(target) > 0.005) frame = requestAnimationFrame(tick);
      else {
        frame = 0;
        root.style.removeProperty("--sway");
      }
    };
    const onScroll = () => {
      // bottom of the page: items in the last fifth never cross the trigger line, so slap them on now
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2)
        for (const el of [...hidden.keys()]) slap(el, 0);
      const dy = scrollY - lastY;
      lastY = scrollY;
      target = Math.max(-0.6, Math.min(0.6, dy * 0.02));
      if (!frame) frame = requestAnimationFrame(tick);
    };
    addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      // never leave anything hidden (dev double-run, route change before it scrolled in)
      for (const a of hidden.values()) a.cancel();
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      root.style.removeProperty("--sway");
    };
  }, [path]);

  return null;
}
