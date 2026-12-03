"use client";

import { useEffect, useState } from "react";

/**
 * Sticky row of numbered circles for the case-study sections. The circle for the section in view
 * fills green; lines before it are solid, later ones dashed. Clicking scrolls to the section.
 */
export function ProgressLine({ items }: { items: { id: string; title: string }[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = items.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    // A section is "in view" once its top passes 40% of the viewport height.
    const io = new IntersectionObserver(
      () => {
        const line = innerHeight * 0.4;
        let i = 0;
        els.forEach((el, n) => {
          if (el.getBoundingClientRect().top < line) i = n;
        });
        setActive(i);
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="Case study sections" className="z-30 bg-paper py-4 md:sticky md:top-20">
      <ol className="flex items-start">
        {items.map((s, i) => {
          const on = i === active;
          return (
            <li key={s.id} className={`flex items-start ${i < items.length - 1 ? "flex-1" : ""}`}>
              <a href={`#${s.id}`} aria-current={on ? "step" : undefined} className="group flex flex-col items-start gap-2">
                <span
                  className={`font-dot flex size-11 items-center justify-center rounded-full border-2 border-ink text-[16px] font-black shadow-[3px_3px_0_var(--ink)] md:size-14 md:text-[20px] ${
                    on ? "bg-green" : "bg-white group-hover:bg-mint"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className={`label font-semibold whitespace-nowrap ${on ? "" : "sr-only md:not-sr-only"}`}>{s.title}</span>
              </a>
              {i < items.length - 1 && (
                <span
                  aria-hidden
                  className={`mx-2 mt-[21px] h-0 flex-1 border-t-[3px] border-ink md:mt-[26px] ${i < active ? "border-solid" : "border-dashed"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
