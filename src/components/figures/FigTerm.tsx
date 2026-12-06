"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/src/content";

/**
 * For projects without a diagram: a terminal session that opens the project.
 * The command types itself out, then the name prints large and the facts
 * follow as output, all of it real.
 */
export function FigTerm({ project: p }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const [on, setOn] = useState(false);

  // Size the name so it fills the panel's width, never more.
  useEffect(() => {
    const box = ref.current;
    const name = nameRef.current;
    if (!box || !name) return;
    const fit = () => {
      name.style.setProperty("--fit", "100px");
      const avail = box.clientWidth - 48;
      const size = Math.min(112, (100 * avail) / name.scrollWidth);
      name.style.setProperty("--fit", `${Math.floor(size)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cmd = `open ${p.slug}`;
  const lines: [string, string][] = [
    ["type", p.kind.toLowerCase()],
    ["stack", p.stack.join(", ").toLowerCase()],
    ["about", p.oneLiner],
  ];
  if (p.caseStudy.results?.[0]) lines.push(["status", p.caseStudy.results[0]]);

  return (
    <div
      ref={ref}
      className={on ? "tfig is-on" : "tfig"}
      style={{ "--chars": cmd.length, "--len": p.slug.length } as CSSProperties}
      role="img"
      aria-label={`Terminal: open ${p.title}. ${p.oneLiner}`}
    >
      <p className="tfig-line" aria-hidden="true">
        <span className="tfig-ps">~/work $</span>{" "}
        <span className="tfig-cmd">{cmd}</span>
      </p>
      <p ref={nameRef} className="tfig-name" aria-hidden="true">
        {p.slug}
      </p>
      <dl className="tfig-out" aria-hidden="true">
        {lines.map(([k, v], i) => (
          <div key={k} style={{ "--i": i } as CSSProperties}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="tfig-line tfig-end" aria-hidden="true">
        <span className="tfig-ps">~/work/{p.slug} $</span>
        <span className="tfig-caret" />
      </p>
    </div>
  );
}
