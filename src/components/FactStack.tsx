"use client";

import { useState } from "react";
import { copy, type Paint } from "@/src/content";

const paints: Paint[] = ["yellow", "mint", "coral", "mint", "yellow"];
const rest = [-1.5, 2.2, -3, 3, -4]; // resting tilt per note, top first
const about = /^About me:\s*/i;
const pad = (n: number) => String(n).padStart(2, "0");

/** Stack of up to 5 post-its. Click peels the top one off (flies up-right); when empty, click to restack. */
export function FactStack({ facts }: { facts: string[] }) {
  const notes = facts.slice(0, 5);
  const [peeled, setPeeled] = useState(0);
  const left = notes.length - peeled;
  const p = copy.project;

  return (
    <div className="flex flex-col items-start">
      <div className="relative h-[316px] w-[346px]">
        {left === 0 && (
          <button
            type="button"
            onClick={() => setPeeled(0)}
            className="font-display absolute inset-0 border-2 border-dashed border-ink px-8 text-left text-[22px] leading-[1.25] font-bold tracking-[-0.02em]"
          >
            {p.restack}
          </button>
        )}
        {notes
          .map((text, i) => {
            const gone = i < peeled;
            const depth = i - peeled; // 0 = top
            const isAbout = about.test(text);
            return (
              <button
                key={i}
                type="button"
                tabIndex={depth === 0 ? 0 : -1}
                aria-hidden={depth !== 0}
                onClick={() => setPeeled((n) => n + 1)}
                className={`postit no-tape paint-${paints[i]} motion-ok absolute top-0 left-0 flex h-[300px] w-[340px] flex-col items-start gap-3 p-7 text-left transition-[translate,rotate,opacity] duration-[450ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  gone ? "pointer-events-none opacity-0" : ""
                }`}
                data-noslap
                style={{
                  zIndex: notes.length - i,
                  rotate: gone ? "24deg" : `${rest[i]}deg`,
                  translate: gone ? "260px -60px" : `${Math.max(0, depth) * 6}px ${Math.max(0, depth) * 6}px`,
                }}
              >
                <span aria-hidden className="absolute -top-[13px] left-1/2 h-[26px] w-[96px] -translate-x-1/2 -rotate-[1.5deg] bg-white/60" />
                <span className="label font-semibold">
                  {isAbout ? p.aboutMe : `${p.factLabel} ${pad(i + 1)}/${pad(notes.length)}`}
                </span>
                <span className="font-display text-[24px] leading-[1.2] font-bold tracking-[-0.02em]">{text.replace(about, "")}</span>
                <span className="sr-only"> ({p.peelHint})</span>
              </button>
            );
          })}
      </div>
      <p className="label mt-10 text-muted" aria-live="polite">
        {left ? `${p.peelHint} · ${left} ${p.left}` : ""}
      </p>
    </div>
  );
}
