import { motd, promptUser, type Tone } from "@/src/terminal/engine";

const tone: Record<Tone, string> = {
  text: "text-term-text",
  muted: "text-term-muted",
  prompt: "text-term-prompt",
  amber: "text-term-amber",
};

/** Static copy of the terminal's first screen, shown until the real one loads (same box, so nothing shifts). */
export function TerminalShell() {
  return (
    <section
      id="terminal"
      aria-label="Interactive terminal"
      data-no-glow
      className="flex h-full flex-col gap-2 rounded-lg border border-term-border bg-term-bg p-2 font-mono text-[12px] leading-[20px] md:text-[14px] md:leading-[24px]"
    >
      <div className="flex h-10 shrink-0 items-center rounded-sm bg-term-pane px-4">
        <span className="truncate text-[11px] text-term-muted">{promptUser}: ~</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-sm bg-term-pane px-4 pt-3 pb-3">
        <div className="mb-2 min-h-0 flex-1 break-words">
          {motd().map((l, i) => (
            <div key={i} className="whitespace-pre-wrap">
              {l.segs.map((s, j) => (
                <span key={j} className={tone[s.tone ?? "text"]}>
                  {s.text}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="whitespace-pre">
          <span className="text-term-prompt">{promptUser}</span>
          <span className="text-term-text"> ~ %</span>{" "}
          <span aria-hidden className="ml-[1ch] inline-block h-[18px] w-[9px] translate-y-[3px] border border-term-prompt" />
          <span aria-hidden className="ml-1 text-term-ghost after:content-['ls']" />
        </div>
      </div>
    </section>
  );
}
