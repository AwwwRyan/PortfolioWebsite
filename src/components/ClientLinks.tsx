"use client";

import { useState, type ReactNode } from "react";

/**
 * "Email me": opens the mail app, and on a computer also scrolls to the contact form. A page can't tell
 * whether a mail app is set up (on Windows often none is), so the form is always there to land on.
 */
export function EmailButton({ email, children, className }: { email: string; children: ReactNode; className?: string }) {
  return (
    <a
      href={`mailto:${email}`}
      className={className}
      onClick={() => {
        if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return; // phones always have a mail app
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.getElementById("contact")?.closest("section")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }}
    >
      {children}
    </a>
  );
}

/** mailto: link that also copies the address. */
export function EmailLink({ email, className }: { email: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-4">
      <a
        href={`mailto:${email}`}
        className={className}
        onClick={() =>
          navigator.clipboard
            ?.writeText(email)
            .then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            })
            .catch(() => {})
        }
      >
        {email}
      </a>
      <span className="label" aria-live="polite">
        {copied ? "✓ COPIED" : ""}
      </span>
    </span>
  );
}
