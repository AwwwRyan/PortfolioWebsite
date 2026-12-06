"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { copy } from "@/src/content";
import { pageNav } from "@/src/lib/veil";
import { Arrow } from "./Arrow";
import { Mark } from "./Mark";
import { ThemeToggle } from "./ThemeToggle";

/** Light up the chip for a key, so a keypress shows where it went. */
function flash(key: string) {
  const el = document.querySelector<HTMLElement>(`.chip[data-key="${key}"]`);
  if (!el) return;
  el.classList.remove("is-pressed");
  void el.offsetWidth;
  el.classList.add("is-pressed");
  window.setTimeout(() => el.classList.remove("is-pressed"), 220);
}

function Key({ k }: { k: string }) {
  return (
    <span className="chip-key" aria-hidden="true">
      [{k}]
    </span>
  );
}

/** Single-letter shortcuts, ignored while typing (terminal, form) or holding a modifier. */
function useHotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable], #terminal")) return;
      const link = copy.nav.find((l) => l.key === e.key.toUpperCase());
      if (!link) return;
      e.preventDefault();
      flash(link.key);
      if (link.href.endsWith(".pdf")) window.open(link.href, "_blank", "noopener");
      else if (pageNav.go) pageNav.go(link.href);
      else window.location.href = link.href;
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function Nav() {
  useHotkeys();
  // Phones: the links fold into a menu under the header.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav${open ? " is-open" : ""}`}>
      <div className="nav-in">
        <Mark />
        <nav
          id="nav-links"
          className="nav-links"
          aria-label="Sections"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        >
          {copy.nav.map((l) =>
            l.href.endsWith(".pdf") ? (
              <a
                key={l.key}
                className="chip"
                data-key={l.key}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-keyshortcuts={l.key}
                aria-label={`${l.label} (PDF, opens in a new tab)`}
              >
                <Key k={l.key} />
                {l.label}
                <Arrow size="sm" />
              </a>
            ) : (
              <Link key={l.key} className="chip" data-key={l.key} href={l.href} aria-keyshortcuts={l.key} aria-label={l.label}>
                <Key k={l.key} />
                {l.label}
              </Link>
            ),
          )}
          {/* Phones: the theme switch lives in the menu. */}
          <ThemeToggle className="nav-theme-menu" />
        </nav>
        <div className="nav-end">
          <ThemeToggle className="nav-theme-bar" />
          <button
            type="button"
            className="chip chip-ghost nav-burger"
            aria-expanded={open}
            aria-controls="nav-links"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {/* Three bars: the outer two slide together and flip into an X, the middle one shoots off. */}
            <svg aria-hidden viewBox="0 0 12 12" width="14" height="14" className="burger">
              <rect className="burger-a" x="0" y="2" width="12" height="2" fill="currentColor" />
              <rect className="burger-b" x="0" y="5" width="12" height="2" fill="currentColor" />
              <rect className="burger-c" x="0" y="8" width="12" height="2" fill="currentColor" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
