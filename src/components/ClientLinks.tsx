"use client";

import { useState } from "react";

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
