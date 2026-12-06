import type { ReactNode } from "react";
import { copy, easterEggs } from "@/src/content";
import { motd, promptFor, welcomeChips, welcomeCmd, welcomeLines, type Line, type Tone } from "@/src/terminal/engine";

const tone: Record<Tone, string> = {
  text: "text-term-text",
  muted: "text-term-muted",
  prompt: "text-term-prompt",
  amber: "text-term-amber",
};

type WindowAction = "close" | "minimize" | "maximize";
// Traffic lights: red resets, green maximizes, yellow restores a maximized terminal.
const squares: [WindowAction, string][] = [
  ["close", "border-[#e0443e] bg-[#ff5f57]"],
  ["minimize", "border-[#dea123] bg-[#febc2e]"],
  ["maximize", "border-[#1aab29] bg-[#28c840]"],
];

/** Window chrome shared with the real terminal: three squares (close, minimize, maximize), title, size. */
export function TitleBar({ right, onAction }: { right?: ReactNode; onAction?: (a: WindowAction) => void }) {
  return (
    <div className="grid h-9 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-soft px-2 text-[11px] text-muted">
      <span className="flex">
        {squares.map(([a, cls]) =>
          onAction ? (
            <button
              key={a}
              type="button"
              onClick={() => onAction(a)}
              aria-label={easterEggs.window.labels[a]}
              className="group flex size-6 items-center justify-center"
            >
              <span className={`size-2.5 rounded-[1px] border transition-[filter] group-hover:brightness-90 ${cls}`} />
            </button>
          ) : (
            <span key={a} aria-hidden className="flex size-6 items-center justify-center">
              <span className={`size-2.5 rounded-[1px] border ${cls}`} />
            </span>
          ),
        )}
      </span>
      <span>{copy.termTitle}</span>
      <span className="justify-self-end px-2">{right ?? copy.termSize}</span>
    </div>
  );
}

const row = (l: Line, i: number) => (
  <div key={i} className={`-mx-2 min-h-[1lh] px-2 whitespace-pre-wrap ${l.hl ? "bg-term-hl" : ""}`}>
    {l.segs.map((s, j) => (
      <span key={j} className={tone[s.tone ?? "text"]}>
        {s.text}
      </span>
    ))}
  </div>
);

/** Static copy of the terminal's first screen, shown until the real one loads (same box, so nothing shifts). */
export function TerminalShell() {
  return (
    <section
      id="terminal"
      aria-label="Interactive terminal"
      data-no-glow
      className="flex h-[300px] flex-col overflow-hidden rounded-[12px] md:h-full border border-line bg-panel font-mono text-[12px] leading-[20px] md:text-[14px] md:leading-[24px]"
    >
      <TitleBar right={<span className="max-md:hidden">{copy.termSize}</span>} />
      <div className="m-1.5 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[6px] bg-term-bg">
        <div className="min-h-0 flex-1 overflow-hidden px-4 pt-4 break-words md:px-5">
          <div className="mb-3">{motd().map(row)}</div>
          <div className="mb-3">
            <div className="whitespace-pre-wrap">
              <span className="text-term-prompt">{promptFor([])}</span>
              <span className="text-term-text"> % {welcomeCmd}</span>
            </div>
            {welcomeLines().map(row)}
          </div>
        </div>
        <div className="shrink-0 px-4 pb-3 whitespace-pre md:px-5">
          <span className="text-term-prompt">{promptFor([])}</span>
          <span className="text-term-text"> %</span>
          <span aria-hidden className="ml-[1ch] inline-block h-[18px] w-[9px] translate-y-[3px] border border-term-prompt" />
          <span aria-hidden className="ml-1 text-term-ghost after:content-['cd_projects']" />
        </div>
        <span aria-hidden className="term-expand md:hidden">
          tap to expand <span>▾</span>
        </span>
        <div className="shrink-0 border-t border-term-hl px-4 py-3 max-md:hidden md:px-5">
          <span className="mb-2 block text-[11px] tracking-[0.04em] text-term-muted uppercase">{copy.termTry}</span>
          <div aria-hidden className="flex gap-2 overflow-hidden">
            {welcomeChips.map((c) => (
              <span key={c} className="flex min-h-11 shrink-0 items-center rounded-[4px] border border-term-muted px-3 text-[12px] whitespace-nowrap text-term-text md:min-h-9">
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
