"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { copy, type Project } from "@/src/content";
import {
  bootLines,
  copyLine,
  complete,
  cwdFromParam,
  findProject,
  motd,
  promptLabel,
  promptUser,
  run as runEngine,
  urlQuery,
  type Line,
  type Seg,
  type Tone,
} from "@/src/terminal/engine";
import { setTheme } from "@/src/lib/theme";
import { ProjectMedia } from "./ProjectMedia";
import { connectTerminal, disconnectTerminal } from "./termBus";

interface Entry {
  id: number;
  cwd: string[];
  cmd?: string; // undefined = no prompt echo (motd)
  lines: Line[];
}
interface TermState {
  entries: Entry[];
  cwd: string[];
  history: string[];
  prev: string[] | null; // previous folder, for `cd -`
  suggestions: string[];
  slug: string | null; // last opened project (kept while the pane animates closed)
  open: boolean;
}

type Mode = "home" | "notfound";

const tone: Record<Tone, string> = {
  text: "text-term-text",
  muted: "text-term-muted",
  prompt: "text-term-prompt",
  amber: "text-term-amber",
};

const initialState = (mode: Mode): TermState => ({
  entries: mode === "home" ? [{ id: 0, cwd: [], lines: motd() }] : [],
  cwd: [],
  history: [],
  suggestions: mode === "home" ? ["ls", "cd projects", "help"] : ["ls", "cd ~", "open work"],
  slug: null,
  prev: null,
  open: false,
});


export function Terminal({ mode = "home" }: { mode?: Mode }) {
  const router = useRouter();
  const [s, setS] = useState<TermState>(() => initialState(mode));
  const sRef = useRef(s);
  const [input, setInput] = useState("");
  const [caret, setCaret] = useState(0);
  const [ghost, setGhost] = useState(mode === "home");
  const [focused, setFocused] = useState(false);
  const [booting, setBooting] = useState(mode === "home");
  const idRef = useRef(1);
  const histIdx = useRef<number | null>(null);
  const comp = useRef<{ list: string[]; i: number } | null>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLElement>(null);

  const commit = useCallback(
    (next: TermState) => {
      sRef.current = next;
      setS(next);
      if (mode !== "home") return;
      const url = `${window.location.pathname}${urlQuery(next.cwd, next.open ? next.slug : null)}${window.location.hash}`;
      if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`)
        window.history.replaceState(null, "", url);
    },
    [mode],
  );

  const run = useCallback(
    (cmd: string, { record = true }: { record?: boolean } = {}) => {
      const cur = sRef.current;
      const res = runEngine(cmd, cur);
      let next: TermState = {
        ...cur,
        cwd: res.cwd,
        prev: res.cwd.join("/") !== cur.cwd.join("/") ? cur.cwd : cur.prev,
        suggestions: res.suggestions,
        history: record && cmd.trim() ? [...cur.history, cmd.trim()] : cur.history,
        entries: [...cur.entries, { id: idRef.current++, cwd: cur.cwd, cmd, lines: res.lines }],
      };
      for (const e of res.effects) {
        if (e.type === "open") next = { ...next, slug: e.slug, open: true };
        else if (e.type === "clear") next = { ...next, entries: [{ id: idRef.current++, cwd: [], lines: motd(true) }] };
        else if (e.type === "theme") setTheme(e.value);
        else if (e.type === "copy") {
          // Report what really happened (blocked clipboard, plain http, old browser -> "copy failed").
          const report = (ok: boolean) => {
            const cur = sRef.current;
            const last = cur.entries[cur.entries.length - 1];
            if (!last) return;
            commit({ ...cur, entries: [...cur.entries.slice(0, -1), { ...last, lines: [...last.lines, copyLine(ok)] }] });
          };
          if (navigator.clipboard) navigator.clipboard.writeText(e.text).then(() => report(true), () => report(false));
          else queueMicrotask(() => report(false));
        }
        else if (e.type === "url") {
          if (e.newTab) window.open(e.href, "_blank", "noopener");
          else router.push(e.href);
        }
      }
      commit(next);
    },
    [commit, router],
  );

  const closePreview = useCallback(() => {
    if (sRef.current.open) commit({ ...sRef.current, open: false });
  }, [commit]);

  const submit = useCallback(
    (cmd: string) => {
      run(cmd);
      setInput("");
      setCaret(0);
      setGhost(false);
      histIdx.current = null;
      comp.current = null;
    },
    [run],
  );

  // Clicked commands are typed into the prompt first so the eye can follow, then run.
  const typing = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopTyping = () => {
    if (typing.current) clearTimeout(typing.current);
    typing.current = null;
  };
  const typeAndRun = useCallback(
    (cmd: string) => {
      stopTyping();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return submit(cmd);
      setGhost(false);
      setInput("");
      setCaret(0);
      let i = 0;
      const step = () => {
        i++;
        setInput(cmd.slice(0, i));
        setCaret(i);
        typing.current =
          i < cmd.length
            ? setTimeout(step, 55 + Math.random() * 35)
            : setTimeout(() => {
                typing.current = null;
                submit(cmd);
              }, 220);
      };
      typing.current = setTimeout(step, 80);
    },
    [submit],
  );
  useEffect(() => stopTyping, []);

  // URL -> state (first load, back/forward, links from project pages).
  const syncFromUrl = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    const cwd = cwdFromParam(params.get("cd"));
    const slug = findProject(params.get("open") ?? "")?.slug ?? null;
    const cur = sRef.current;
    if (cwd.join("/") !== cur.cwd.join("/")) run(`cd ~/${cwd.join("/")}`, { record: false });
    if (slug && (slug !== cur.slug || !cur.open)) run(`open ${slug}`, { record: false });
    else if (!slug && cur.open) closePreview();
  }, [run, closePreview]);

  useEffect(() => {
    if (mode === "notfound") {
      let path = window.location.pathname;
      try {
        path = decodeURIComponent(path);
      } catch {} // malformed %-escape: show it raw instead of crashing
      path = path.replace(/^\/+/, "");
      // Always an error here, even if the path happens to exist in the virtual FS.
      const lines: Line[] = [{ segs: [{ text: `cd: no such file or directory: ${path}`, tone: "amber" }] }];
      commit({ ...sRef.current, entries: [{ id: idRef.current++, cwd: [], cmd: `cd ${path}`, lines }] });
      return;
    }
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [mode, syncFromUrl, commit]);

  // First-visit boot lines: <=400ms, once per session, skipped for reduced motion.
  useEffect(() => {
    if (!booting) return;
    let seen = true;
    try {
      seen = sessionStorage.getItem("booted") === "1";
      sessionStorage.setItem("booted", "1");
    } catch {}
    const instant = seen || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setBooting(false), instant ? 0 : 400);
    return () => clearTimeout(t);
  }, [booting]);

  // Work-section links and Esc.
  useEffect(() => {
    const onRun = (e: Event) => {
      rootRef.current?.scrollIntoView({ block: "start" });
      typeAndRun((e as CustomEvent<string>).detail);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closePreview();
    };
    window.addEventListener("term:run", onRun);
    window.addEventListener("keydown", onKey);
    connectTerminal().forEach((cmd) => onRun(new CustomEvent("term:run", { detail: cmd })));
    return () => {
      disconnectTerminal();
      window.removeEventListener("term:run", onRun);
      window.removeEventListener("keydown", onKey);
    };
  }, [typeAndRun, closePreview]);

  useLayoutEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [s.entries, booting]);

  const setValue = (v: string) => {
    setInput(v);
    setCaret(v.length);
    setGhost(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    stopTyping();
    const { history, cwd } = sRef.current;
    if (e.key === "Enter") {
      e.preventDefault();
      submit(input || (ghost ? "ls" : ""));
    } else if (e.key === "Tab") {
      if (!input.trim()) return; // let Tab leave the terminal
      e.preventDefault();
      const c = comp.current;
      if (c && c.list[c.i] === input) {
        c.i = (c.i + 1) % c.list.length;
        setValue(c.list[c.i]);
      } else {
        const list = complete(input, cwd);
        if (!list.length) return;
        comp.current = { list, i: 0 };
        setValue(list[0]);
      }
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!history.length) return;
      e.preventDefault();
      const up = e.key === "ArrowUp";
      const i = histIdx.current;
      const ni = up ? (i === null ? history.length - 1 : Math.max(0, i - 1)) : i === null ? null : i + 1;
      if (ni === null || ni >= history.length) {
        histIdx.current = null;
        setValue("");
      } else {
        histIdx.current = ni;
        setValue(history[ni]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      run("clear", { record: false });
    }
  };

  const seg = (sg: Seg, k: number) => {
    const cls = tone[sg.tone ?? "text"];
    if (sg.run)
      return (
        <button key={k} type="button" onClick={() => typeAndRun(sg.run!)} className={`${cls} hover:bg-term-hl`}>
          {sg.text}
        </button>
      );
    if (sg.href) {
      const ext = sg.href.startsWith("http");
      return (
        <a
          key={k}
          href={sg.href}
          className={`${cls} underline underline-offset-4 hover:bg-term-hl`}
          {...(ext || sg.href.endsWith(".pdf") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {sg.text}
        </a>
      );
    }
    return (
      <span key={k} className={cls}>
        {sg.text}
      </span>
    );
  };

  const renderLine = (l: Line, k: number) =>
    l.run ? (
      <button
        key={k}
        type="button"
        onClick={() => typeAndRun(l.run!)}
        className="block w-full text-left whitespace-pre-wrap hover:bg-term-hl"
      >
        {l.segs.map((sg, i) => (
          <span key={i} className={tone[sg.tone ?? "text"]}>
            {sg.text}
          </span>
        ))}
      </button>
    ) : (
      <div key={k} className="min-h-[1lh] whitespace-pre-wrap">
        {l.segs.map(seg)}
      </div>
    );

  const prompt = (cwd: string[]) => (
    <>
      <span className="text-term-prompt">{promptUser}</span>
      <span className="text-term-text"> {promptLabel(cwd)} %</span>
    </>
  );

  const project: Project | undefined = s.slug ? findProject(s.slug) : undefined;
  const chips = [...new Set(s.suggestions)];
  const mobileChips = ["ls", "cd ..", "contact"].filter((c) => !chips.includes(c));

  return (
    <section
      ref={rootRef}
      id="terminal"
      aria-label="Interactive terminal"
      data-no-glow
      onClick={(e) => {
        const t = e.target as HTMLElement;
        if (!t.closest("button,a,aside") && !window.getSelection()?.toString()) inputRef.current?.focus();
      }}
      className={`flex flex-col gap-2 rounded-lg border border-term-border bg-term-bg p-2 font-mono text-[12px] leading-[20px] md:text-[14px] md:leading-[24px] ${
        mode === "home" ? "h-full" : "h-[420px]"
      }`}
    >
      <div className="flex h-10 shrink-0 items-center justify-between rounded-sm bg-term-pane px-4">
        <span className="truncate text-[11px] text-term-muted">
          {promptUser}: {s.cwd.length ? `~/${s.cwd.join("/")}` : "~"}
        </span>
        {s.open && (
          <button type="button" onClick={closePreview} className="hidden text-[11px] text-term-muted hover:text-term-text md:block">
            esc CLOSE PREVIEW
          </button>
        )}
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col rounded-sm bg-term-pane">
          <div ref={outRef} role="log" aria-live="polite" aria-label="Terminal output" className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 break-words">
            {booting
              ? bootLines().map(renderLine)
              : s.entries.map((e) => (
                  <div key={e.id} className="mb-2">
                    {e.cmd !== undefined && (
                      <div className="whitespace-pre-wrap">
                        {prompt(e.cwd)} <span className="text-term-text">{e.cmd}</span>
                      </div>
                    )}
                    {e.lines.map(renderLine)}
                  </div>
                ))}
          </div>

          <div className="shrink-0 px-4 pb-3">
            <label className="flex items-center whitespace-pre">
              <span className="sr-only">Terminal command</span>
              {prompt(s.cwd)}{" "}
              <span className="relative ml-[1ch] min-w-0 flex-1">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    stopTyping();
                    setInput(e.target.value);
                    setCaret(e.target.selectionStart ?? e.target.value.length);
                    setGhost(false);
                    comp.current = null;
                  }}
                  onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
                  onKeyDown={onKeyDown}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  aria-label="Terminal command"
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  className="w-full bg-transparent text-term-text caret-transparent outline-none focus-visible:outline-none"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center"
                  style={{ left: `${caret}ch` }}
                >
                  <span
                    className={`inline-block h-[18px] w-[9px] ${
                      focused ? "cursor-block bg-term-prompt" : "border border-term-prompt"
                    }`}
                  />
                  {/* pseudo-element: decorative placeholder, not content */}
                  {ghost && !input && <span className="ml-1 text-term-ghost after:content-['ls']" />}
                </span>
              </span>
            </label>
          </div>

          <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-term-hl px-4 py-3" aria-label="Suggested commands">
            {chips.map((c) => (
              <Chip key={c} cmd={c} onRun={typeAndRun} />
            ))}
            {mobileChips.map((c) => (
              <Chip key={c} cmd={c} onRun={typeAndRun} className="md:hidden" />
            ))}
          </div>
        </div>

        <aside
          aria-label="Project preview"
          inert={!s.open}
          className={`motion-ok fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-lg bg-term-pane p-2 transition-transform duration-200 md:static md:z-auto md:max-h-none md:translate-y-0 md:overflow-hidden md:rounded-sm md:p-0 md:transition-[width,margin] ${
            s.open ? "translate-y-0 md:ml-2 md:w-[568px]" : "translate-y-full md:ml-0 md:w-0"
          }`}
        >
          {project && (
            <div key={project.slug} className="fade-in flex flex-col gap-4 md:h-full md:w-[568px] md:overflow-y-auto md:p-2">
              <ProjectMedia project={project} term sizes="(min-width: 768px) 552px, 100vw" frameClass="rounded-sm md:rounded-none" />
              <div className="flex flex-col gap-3 px-2 pb-2">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[11px] tracking-[0.02em] text-term-muted uppercase">
                    {copy.kindLabel[project.kind]} · {copy.statusLabel[project.status]}
                  </span>
                  <button type="button" onClick={closePreview} className="text-[11px] text-term-muted hover:text-term-text md:hidden">
                    CLOSE
                  </button>
                </div>
                <h2 className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-term-text md:text-[36px]">
                  {project.title}
                </h2>
                <p className="font-sans text-[15px] leading-[1.5] text-term-text">{project.oneLiner}</p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] uppercase">
                  {project.links.live && (
                    <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="text-term-prompt underline underline-offset-4">
                      OPEN LIVE →
                    </a>
                  )}
                  {project.caseStudy && (
                    <Link href={`/work/${project.slug}`} className="text-term-prompt underline underline-offset-4">
                      CASE STUDY →
                    </Link>
                  )}
                  {project.links.code && (
                    <a href={project.links.code} target="_blank" rel="noopener noreferrer" className="text-term-prompt underline underline-offset-4">
                      CODE →
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

function Chip({ cmd, onRun, className = "" }: { cmd: string; onRun: (c: string) => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => onRun(cmd)}
      className={`shrink-0 border border-term-muted px-3 py-1 text-[12px] leading-[20px] whitespace-nowrap text-term-text hover:bg-term-hl ${className}`}
    >
      {cmd}
    </button>
  );
}
