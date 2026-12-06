"use client";

import { useActionState, useEffect, useRef } from "react";
import { copy } from "@/src/content";
import { sendContact } from "@/src/actions/contact";
import { emptyValues, LIMITS, type ContactState, type Field } from "@/src/lib/contact";

const initial: ContactState = { status: "idle", values: emptyValues, errors: {} };
const f = copy.form;

export function ContactForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(sendContact, initial);
  const startRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // Start the "human typing time" clock in the browser, not at build time.
  useEffect(() => {
    if (startRef.current) startRef.current.value = String(Date.now());
  }, []);
  useEffect(() => {
    if (state.status === "success") doneRef.current?.focus();
  }, [state]);

  if (state.status === "success")
    return (
      <div role="status">
        <h3 ref={doneRef} tabIndex={-1} className="font-display text-[28px] font-bold tracking-[-0.03em]">
          {f.successTitle}
        </h3>
        <p className="mt-2 text-[16px] leading-[1.5] text-muted">{f.successBody}</p>
      </div>
    );

  const field = (name: Field, label: string, input: (p: Record<string, unknown>) => React.ReactNode, placeholder?: string, grow = false) => {
    const err = state.errors[name];
    return (
      <div className={grow ? "flex flex-1 flex-col" : undefined}>
        <label htmlFor={`cf-${name}`} className="label block text-muted">
          {label}
        </label>
        {input({
          id: `cf-${name}`,
          name,
          // values come back from the server so React's post-submit reset keeps what was typed
          defaultValue: state.values[name],
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? `cf-${name}-err` : undefined,
          placeholder,
          className:
            `mt-2 block w-full ${grow ? "min-h-32 flex-1 resize-none" : ""} rounded-[6px] border border-soft bg-paper px-3 py-2.5 text-[16px] leading-[1.5] text-ink transition-colors placeholder:text-muted hover:border-ink focus:border-hl focus:shadow-[0_0_0_1px_var(--hl)] focus:outline-none aria-invalid:border-hl`,
        })}
        {err && (
          <p id={`cf-${name}-err`} className="mt-2 text-[15px] font-semibold">
            Error: {err}
          </p>
        )}
      </div>
    );
  };

  return (
    <form action={action} className="flex flex-1 flex-col gap-5" aria-describedby="cf-status">
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", f.name, (p) => <input {...p} type="text" required maxLength={LIMITS.name} autoComplete="name" />, f.namePlaceholder)}
        {field(
          "email",
          f.email,
          (p) => <input {...p} type="email" required maxLength={LIMITS.email} autoComplete="email" spellCheck={false} />,
          f.emailPlaceholder,
        )}
      </div>
      {field("message", f.message, (p) => (
        <textarea
          {...p}
          required
          rows={4}
          minLength={LIMITS.minMessage}
          maxLength={LIMITS.message}
        />
      ), f.messagePlaceholder, true)}

      {/* spam traps: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={startRef} type="hidden" name="t" />

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-soft pt-5">
        <button type="submit" disabled={pending} className="btn btn-ink disabled:opacity-60">
          {pending ? f.sending : f.send}
        </button>
        <p className="text-[14px] text-muted">{f.privacy}</p>
      </div>

      <p id="cf-status" role="status" aria-live="polite" className="text-[15px] leading-[1.5] empty:-mt-5">
        {state.status === "error" && state.message}
        {state.status === "error" && state.message === f.failed && (
          <>
            {" "}
            <a href={`mailto:${email}`} className="ul font-semibold">
              {email}
            </a>
          </>
        )}
      </p>
    </form>
  );
}
