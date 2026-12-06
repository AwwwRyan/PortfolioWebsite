"use client";

import { useRouter } from "next/navigation";
import { pageNav } from "@/src/lib/veil";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { copy, easterEggs } from "@/src/content";
import { TitleBar } from "./TerminalShell";
import { TermMenu, type MenuItem } from "./TermMenu";
import {
  bootLines,
  copyLine,
  complete,
  cwdFromParam,
  findProject,
  motd,
  promptFor,
  run as runEngine,
  urlQuery,
  welcomeChips,
  welcomeCmd,
  welcomeGhost,
  welcomeLines,
  type Line,
  type Seg,
  type Tone,
} from "@/src/terminal/engine";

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
}

type Mode = "home" | "notfound";

const tone: Record<Tone, string> = {
  text: "text-term-text",
  muted: "text-term-muted",
  prompt: "text-term-prompt",
  amber: "text-term-amber",
};

const initialState = (mode: Mode): TermState => ({
  entries:
    mode === "home"
      ? [
          { id: 0, cwd: [], lines: motd() },
          { id: 1, cwd: [], cmd: welcomeCmd, lines: welcomeLines() },
        ]
      : [],
  cwd: [],
  history: [],
  suggestions: mode === "home" ? welcomeChips : ["ls", "cd ~", "open work"],
  prev: null,
});


// Phones (below Tailwind's md): the home terminal starts compact and expands in place, never full screen.
const PHONE = "(max-width: 767px)";
const onPhoneChange = (cb: () => void) => {
  const mq = matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const usePhone = () => useSyncExternalStore(onPhoneChange, () => matchMedia(PHONE).matches, () => false);

export function Terminal({ mode = "home" }: { mode?: Mode }) {
  const router = useRouter();
  const [s, setS] = useState<TermState>(() => initialState(mode));
  const sRef = useRef(s);
  const [input, setInput] = useState("");
  const [caret, setCaret] = useState(0);
  const [ghost, setGhost] = useState(mode === "home");
  const [focused, setFocused] = useState(false);
  const [booting, setBooting] = useState(mode === "home");
  const [max, setMax] = useState(false);
  const phone = usePhone();
  const [expanded, setExpanded] = useState(false);
  const compact = phone && mode === "home" && !expanded;
  const [menu, setMenu] = useState<{ x: number; y: number; sel: string } | null>(null);
  const idRef = useRef(2);
  const histIdx = useRef<number | null>(null);
  const comp = useRef<{ list: string[]; i: number } | null>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = useCallback(
    (next: TermState) => {
      sRef.current = next;
      setS(next);
      if (mode !== "home") return;
      const url = `${window.location.pathname}${urlQuery(next.cwd)}${window.location.hash}`;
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
        if (e.type === "clear") next = { ...next, entries: [{ id: idRef.current++, cwd: [], lines: motd(true) }] };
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
          else if (pageNav.go) pageNav.go(e.href);
          else router.push(e.href);
        }
      }
      commit(next);
    },
    [commit, router],
  );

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
    // old ?open=<slug> links go to the project page
    const slug = findProject(params.get("open") ?? "")?.slug;
    if (slug) return router.replace(`/work/${slug}`);
    if (cwd.join("/") !== sRef.current.cwd.join("/")) run(`cd ~/${cwd.join("/")}`, { record: false });
  }, [run, router]);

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

  // Window buttons: red starts the terminal over, green makes it big (full screen; on phones, taller),
  // yellow brings a big terminal back to its normal size and does nothing otherwise. Esc also restores.
  const say = useCallback(
    (lines: Line[]) => {
      const cur = sRef.current;
      commit({ ...cur, entries: [...cur.entries, { id: idRef.current++, cwd: cur.cwd, lines }] });
    },
    [commit],
  );
  const onWindow = (a: "close" | "minimize" | "maximize") => {
    const w = easterEggs.window;
    if (a === "close") {
      stopTyping();
      commit(initialState(mode));
      setInput("");
      setCaret(0);
      setGhost(mode === "home");
      histIdx.current = null;
      setMax(false);
    } else if (phone) setExpanded(a === "maximize");
    else if (a === "maximize" ? !max : max) {
      say([{ segs: [{ text: max ? w.restore : w.maximize, tone: "muted" }] }]);
      setMax(!max);
    }
  };
  useEffect(() => {
    if (!max) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setMax(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [max]);

  useLayoutEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [s.entries, booting, max, expanded]);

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
      submit(input || (ghost ? welcomeGhost : ""));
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
        className={`-mx-2 block w-[calc(100%+16px)] px-2 text-left whitespace-pre-wrap hover:bg-term-hl ${l.hl ? "bg-term-hl" : ""}`}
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
      <span className="text-term-prompt">{promptFor(cwd)}</span>
      <span className="text-term-text"> %</span>
    </>
  );

  const closeMenu = useCallback(() => {
    setMenu(null);
    inputRef.current?.focus({ preventScroll: true });
  }, []);
  const toClipboard = (text: string, what: string) =>
    navigator.clipboard
      ?.writeText(text)
      .then(() => say([{ segs: [{ text: "✓ copied", tone: "prompt" }, { text: ` ${what}`, tone: "muted" }] }]))
      .catch(() => say([{ segs: [{ text: "copy failed", tone: "amber" }] }]));
  const menuItems = (sel: string): MenuItem[] => [
    { label: "Copy", hint: "Ctrl+C", disabled: !sel, act: () => toClipboard(sel, "selection") },
    {
      label: "Paste",
      hint: "Ctrl+V",
      act: () =>
        navigator.clipboard
          ?.readText()
          .then((t) => {
            const text = t.trim();
            // Same as a keyboard paste: a site path runs straight away, anything else lands in the prompt.
            if (!input && /^[~/]\S*$/.test(text)) submit(text);
            else setValue(input + text.replace(/\s+/g, " "));
          })
          .catch(() => say([{ segs: [{ text: "paste blocked by the browser — use Ctrl+V", tone: "amber" }] }])),
    },
    { label: "Copy current path", act: () => toClipboard(s.cwd.length ? `~/${s.cwd.join("/")}` : "~", "path") },
    "sep",
    { label: "Clear", hint: "Ctrl+L", act: () => submit("clear") },
    { label: "Help", act: () => submit("help") },
    { label: "Go home", hint: "cd ~", act: () => submit("cd ~") },
    phone
      ? { label: expanded ? "Shrink" : "Expand", act: () => setExpanded(!expanded) }
      : { label: max ? "Restore size" : "Maximize", hint: max ? "Esc" : undefined, act: () => setMax(!max) },
  ];

  const chips = [...new Set(s.suggestions)];
  const mobileChips = ["ls", "cd ..", "contact"].filter((c) => !chips.includes(c));

  return (
    <section
      id="terminal"
      aria-label="Interactive terminal"
      data-no-glow
      onContextMenu={(e) => {
        if (menu) return; // second right-click: the browser's own menu
        e.preventDefault();
        const sel = window.getSelection()?.toString() ?? "";
        // From the keyboard (context-menu key) there is no pointer: open by the prompt.
        const r = inputRef.current?.getBoundingClientRect();
        const kb = e.clientX === 0 && e.clientY === 0 && r;
        setMenu({ x: kb ? r.left : e.clientX, y: kb ? r.top - 8 : e.clientY, sel });
      }}
      onClick={(e) => {
        const t = e.target as HTMLElement;
        // Compact on a phone: the first tap opens it up (a tapped chip still runs); no keyboard yet.
        if (compact && !t.closest("button")) return setExpanded(true); // window buttons do their own thing
        if (!t.closest("button,a") && !window.getSelection()?.toString()) inputRef.current?.focus();
      }}
      className={`flex flex-col overflow-hidden rounded-[12px] border border-line bg-panel font-mono text-[12px] leading-[20px] md:text-[14px] md:leading-[24px] ${
        max && !phone
          ? "fixed inset-3 z-50 md:inset-8"
          : mode === "home"
            ? `transition-[height] duration-300 ease-out md:h-full ${expanded ? "h-[min(72svh,560px)]" : "h-[300px]"}`
            : "h-[420px]"
      }`}
    >
      <TitleBar
        onAction={onWindow}
        right={
          phone && mode === "home" ? (
            expanded ? (
              <button type="button" className="text-muted" onClick={() => setExpanded(false)}>
                shrink ▴
              </button>
            ) : (
              ""
            )
          ) : undefined
        }
      />
      {menu && <TermMenu x={menu.x} y={menu.y} items={menuItems(menu.sel)} onClose={closeMenu} />}

      <div className="m-1.5 flex min-h-0 flex-1 overflow-hidden rounded-[6px] bg-term-bg">
        <div className="flex min-w-0 flex-1 flex-col">
          <div ref={outRef} role="log" aria-live="polite" aria-label="Terminal output" className="scroll-term min-h-0 flex-1 overflow-y-auto px-4 pt-4 break-words md:px-5">
            {booting
              ? bootLines().map(renderLine)
              : s.entries.map((e) => (
                  <div key={e.id} className="mb-3">
                    {e.cmd !== undefined && (
                      <div className="whitespace-pre-wrap">
                        {prompt(e.cwd)} <span className="text-term-text">{e.cmd}</span>
                      </div>
                    )}
                    {e.lines.map(renderLine)}
                  </div>
                ))}
          </div>

          <div className="shrink-0 px-4 pb-3 md:px-5">
            <label className="flex items-center whitespace-pre">
              <span className="sr-only">Terminal command</span>
              {prompt(s.cwd)}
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
                  onPaste={(e) => {
                    // A path copied from the page (~/stack.md) runs as soon as it lands in an empty prompt.
                    const text = e.clipboardData.getData("text").trim();
                    if (input || !/^[~/]\S*$/.test(text)) return;
                    e.preventDefault();
                    stopTyping();
                    submit(text);
                  }}
                  onFocus={() => {
                    setFocused(true);
                    if (compact) setExpanded(true); // typing needs the room (also from "Open terminal")
                  }}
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
                  {ghost && !input && <span className="ml-1 text-term-ghost after:content-['cd_projects']" />}
                </span>
              </span>
            </label>
          </div>

          {compact ? (
            // Compact (phones): one clear way in; the chips come with the room.
            <button type="button" className="term-expand" onClick={() => setExpanded(true)}>
              tap to expand <span aria-hidden="true">▾</span>
            </button>
          ) : (
          <div className="shrink-0 border-t border-term-hl px-4 py-3 md:px-5" aria-label="Suggested commands" role="group">
            <span className="mb-2 block text-[11px] tracking-[0.04em] text-term-muted uppercase">{copy.termTry}</span>
            <div className="scroll-term flex gap-2 overflow-x-auto max-md:[scrollbar-width:none]">
              {chips.map((c) => (
                <Chip key={c} cmd={c} onRun={typeAndRun} />
              ))}
              {mobileChips.map((c) => (
                <Chip key={c} cmd={c} onRun={typeAndRun} className="md:hidden" />
              ))}
            </div>
          </div>
          )}
        </div>

      </div>
    </section>
  );
}

function Chip({ cmd, onRun, className = "" }: { cmd: string; onRun: (c: string) => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => onRun(cmd)}
      className={`min-h-11 shrink-0 rounded-[4px] border border-term-muted px-3 text-[12px] leading-[20px] whitespace-nowrap text-term-text hover:bg-term-hl md:min-h-9 ${className}`}
    >
      {cmd}
    </button>
  );
}
