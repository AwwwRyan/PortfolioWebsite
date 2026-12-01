"use client";

import { useState, type ReactNode } from "react";
import { runInTerminal } from "./Terminal";

/** Opens a project in the terminal preview; without JS the href restores it from the URL. */
export function OpenInTerminal({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`/?open=${slug}#terminal`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        runInTerminal(`open ${slug}`);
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
      <span className="label text-accent" aria-live="polite">
        {copied ? "✓ COPIED" : ""}
      </span>
    </span>
  );
}
