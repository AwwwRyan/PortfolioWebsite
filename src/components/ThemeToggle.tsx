"use client";

import { useSyncExternalStore } from "react";
import { storedTheme, systemTheme, THEME_KEY, type Theme } from "@/src/lib/theme";
import { veil } from "@/src/lib/veil";

const root = () => document.documentElement;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributeFilter: ["data-theme"] });
  // Follow the system live until the visitor picks a theme of their own.
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const follow = () => {
    if (!storedTheme()) root().dataset.theme = systemTheme();
  };
  mq.addEventListener("change", follow);
  return () => {
    observer.disconnect();
    mq.removeEventListener("change", follow);
  };
}

/** Blueprint (light) / Night (dark). Defaults to the system theme; the head script in layout sets it before paint. */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(
    subscribe,
    () => (root().dataset.theme as Theme | undefined) ?? null,
    () => null,
  );
  const next: Theme = theme === "night" ? "blueprint" : "night";

  const toggle = () => {
    try {
      // Back to the system's own theme = forget the choice, so later system changes apply again.
      if (next === systemTheme()) localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {}
    // ryansite's character dissolve: covered in the old theme, swapped underneath, dissolved into the new one.
    veil(() => {
      root().dataset.theme = next;
    });
  };

  const label = theme ? `Switch to ${next} theme` : "Switch theme";
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={`chip chip-ghost ${className}`}>
      <svg aria-hidden viewBox="0 0 16 16" width="11" height="11">
        <rect x="1" y="1" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x="8" y="1" width="7" height="14" fill="currentColor" />
      </svg>
      {/* the theme you are on (nothing on the server, where it isn't known yet); its width change happens under the dissolve */}
      <span>{theme ?? ""}</span>
    </button>
  );
}
