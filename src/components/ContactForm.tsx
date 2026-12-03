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
        <h3 ref={doneRef} tabIndex={-1} className="font-display text-[28px] font-extrabold tracking-[-0.03em]">
          {f.successTitle}
        </h3>
        <p className="mt-2 text-[16px] leading-[1.5] text-muted">{f.successBody}</p>
      </div>
    );

  const field = (name: Field, label: string, input: (p: Record<string, unknown>) => React.ReactNode, placeholder?: string) => {
    const err = state.errors[name];
    return (
      <div>
        <label htmlFor={`cf-${name}`} className="label block font-semibold">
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
            "mt-2 block w-full border-2 border-ink bg-paper px-3 py-2.5 text-[16px] leading-[1.5] text-ink placeholder:text-muted aria-invalid:border-coral",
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
    <form action={action} className="flex flex-col gap-5" aria-describedby="cf-status">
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
      ), f.messagePlaceholder)}

      {/* spam traps: hidden from people and assistive tech */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={startRef} type="hidden" name="t" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button type="submit" disabled={pending} className="btn paint-green disabled:opacity-60">
          {pending ? f.sending : f.send}
        </button>
        <p className="text-[15px] text-muted">{f.privacy}</p>
      </div>

      <p id="cf-status" role="status" aria-live="polite" className="text-[15px] leading-[1.5]">
        {state.status === "error" && state.message}
        {state.status === "error" && state.message === f.failed && (
          <>
            {" "}
            <a href={`mailto:${email}`} className="font-semibold underline decoration-green-deep decoration-2 underline-offset-4">
              {email}
            </a>
          </>
        )}
      </p>
    </form>
  );
}
