"use client";

import { useEffect, useRef, useState } from "react";
import { pageNav } from "@/src/lib/veil";

const EVENT = "path-copied";
type Detail = { path: string; ok: boolean };

/** A path label (~/stack.md) that copies itself on tap; the terminal opens it when pasted. */
export function CopyPath({ path, label, className = "" }: { path: string; label?: string; className?: string }) {
  const copy = () => {
    const say = (ok: boolean) => window.dispatchEvent(new CustomEvent<Detail>(EVENT, { detail: { path, ok } }));
    if (!navigator.clipboard) return say(false);
    navigator.clipboard.writeText(path).then(() => say(true), () => say(false));
  };
  return (
    <button
      type="button"
      className={`path path-copy ${className}`}
      onClick={copy}
      title="Copy path, then paste it in the terminal"
      aria-label={label ? `Copy path ${path}` : undefined}
    >
      {label ?? path}
    </button>
  );
}

/** Focus the terminal on this page, or go home where the hero has one. */
function openTerminal() {
  const term = document.getElementById("terminal");
  if (!term) return pageNav.go?.("/");
  term.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  // The hero's terminal loads on first interaction, so its input may be a moment away.
  const focus = (tries: number) => {
    const input = document.querySelector<HTMLInputElement>("#terminal input");
    if (input) input.focus({ preventScroll: true });
    else if (tries > 0) window.setTimeout(() => focus(tries - 1), 50);
  };
  focus(40);
}

/** One message for every CopyPath: copied, and where to paste it. Mounted once in the layout. */
export function PathToast() {
  const [msg, setMsg] = useState<Detail | null>(null);
  const timer = useRef(0);
  useEffect(() => {
    const on = (e: Event) => {
      setMsg((e as CustomEvent<Detail>).detail);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMsg(null), 7000);
    };
    window.addEventListener(EVENT, on);
    return () => {
      window.removeEventListener(EVENT, on);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <div className="toast" role="status" aria-live="polite" data-on={msg ? "" : undefined}>
      {msg && (
        <>
          <p>
            <span className="toast-path">{msg.path}</span>
            {msg.ok ? " copied. Paste it into my terminal to open it." : " — type this into my terminal to open it."}
          </p>
          <div className="toast-actions">
            <button
              type="button"
              className="btn btn-ink"
              onClick={() => {
                setMsg(null);
                openTerminal();
              }}
            >
              Open terminal
            </button>
            <button type="button" className="toast-x" aria-label="Dismiss" onClick={() => setMsg(null)}>
              ×
            </button>
          </div>
        </>
      )}
    </div>
  );
}
