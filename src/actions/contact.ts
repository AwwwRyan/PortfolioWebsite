"use server";

import { copy } from "@/src/content";
import { emptyValues, looksLikeBot, readValues, validateContact, type ContactState } from "@/src/lib/contact";

// Sends the contact form to Aryan's inbox through Resend (https://resend.com/docs/api-reference/emails/send-email).
// Env (on the server: .env.production.local next to package.json, or the systemd unit; locally: .env.local):
//   RESEND_API_KEY  required
//   CONTACT_TO      required; until a domain is verified in Resend this must be the email the Resend account was created with
//   CONTACT_FROM    optional; an address on a verified domain, e.g. "Portfolio <hello@yourdomain.com>"
export async function sendContact(_prev: ContactState, fd: FormData): Promise<ContactState> {
  const values = readValues(fd);
  const sent: ContactState = { status: "success", values: emptyValues, errors: {} };

  // Pretend success so bots learn nothing; nothing is sent.
  if (looksLikeBot(fd, Date.now())) return sent;

  const errors = validateContact(values);
  if (Object.keys(errors).length) return { status: "error", values, errors, message: copy.form.fixErrors };

  const failed: ContactState = { status: "error", values, errors: {}, message: copy.form.failed };
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO is not set");
    return failed;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: values.email, // hitting Reply answers the visitor directly
        subject: `Portfolio: message from ${values.name}`,
        text: `${values.message}\n\n— ${values.name} <${values.email}>`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend error", res.status, await res.text());
      return failed;
    }
  } catch (err) {
    console.error("[contact] send failed", err);
    return failed;
  }
  return sent;
}
