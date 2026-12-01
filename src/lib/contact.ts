// Contact form rules, shared by the form (browser) and the server action.
import { copy } from "../content.ts";

export const LIMITS = { name: 100, email: 254, message: 5000, minMessage: 10, minMs: 3000 };

export type Field = "name" | "email" | "message";
export interface ContactValues {
  name: string;
  email: string;
  message: string;
}
export interface ContactState {
  status: "idle" | "success" | "error";
  values: ContactValues; // echoed back so a failed send never loses the typed text
  errors: Partial<Record<Field, string>>;
  message?: string;
}

export const emptyValues: ContactValues = { name: "", email: "", message: "" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(v: ContactValues): Partial<Record<Field, string>> {
  const e = copy.form.errors;
  const errors: Partial<Record<Field, string>> = {};
  if (!v.name) errors.name = e.name;
  else if (v.name.length > LIMITS.name) errors.name = e.tooLong;
  if (!EMAIL.test(v.email)) errors.email = e.email;
  else if (v.email.length > LIMITS.email) errors.email = e.tooLong;
  if (v.message.length < LIMITS.minMessage) errors.message = e.messageShort;
  else if (v.message.length > LIMITS.message) errors.message = e.tooLong;
  return errors;
}

/** Trim, and keep the name on one line (it goes into the email subject). */
export function readValues(fd: FormData): ContactValues {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  return { name: s("name").replace(/[\r\n]+/g, " "), email: s("email"), message: s("message") };
}

/** Bots fill the hidden field, or submit faster than a person can type. No timestamp = no JS, so not judged. */
export function looksLikeBot(fd: FormData, now: number): boolean {
  if (String(fd.get("website") ?? "")) return true;
  const started = Number(fd.get("t"));
  return started > 0 && now - started < LIMITS.minMs;
}
