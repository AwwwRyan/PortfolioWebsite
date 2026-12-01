# Aryan Srivastava — portfolio

Next.js (App Router) site with an interactive terminal. Design brief: `CLAUDE.md`. All copy: `src/content.ts`.

```bash
npm run dev        # http://localhost:3000
npm test           # terminal engine + contact form rules
npm run typecheck
npm run lint
```

## Deploy on a VPS

The site runs as a normal Node server (`next start`) behind Caddy for HTTPS. The contact form and real 404 pages need that server; static file hosting is not enough.

**Full first-timer guide (buying the VPS and domain, DNS, HTTPS, email): [docs/DEPLOY.md](docs/DEPLOY.md).**

**Updating:** `git pull && npm ci && npm run build && sudo systemctl restart portfolio`.

## Environment variables

Put these in `.env.production.local` on the server (and `.env.local` for local dev). Both files are ignored by git.

| Variable | Required | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | yes | API key from resend.com → API Keys |
| `CONTACT_TO` | yes | Inbox that receives form messages. Until your domain is verified in Resend, this **must be the email you signed up to Resend with**. |
| `CONTACT_FROM` | no | Sender on your verified domain, e.g. `Portfolio <hello@yourdomain.com>`. Defaults to Resend's test sender. |
| `SITE_URL` | no | Full site URL before `site.domain` is set in `content.ts`, e.g. `http://203.0.113.10`. |

Once the domain is bought: set `site.domain` in `src/content.ts`, verify the domain in Resend (it gives you DNS records to add),
then set `CONTACT_FROM` to an address on it. After that `CONTACT_TO` can be any inbox.

## Contact form

Posts to a server action (`src/actions/contact.ts`) that sends mail through [Resend](https://resend.com).
Until the variables are set, the form shows a "couldn't send" message with the email address and keeps what was typed.
Each message uses the visitor's address as Reply-To, so replying in your inbox answers them.
Spam: hidden honeypot field plus a minimum fill time. If spam gets through, add Cloudflare Turnstile.

## Audit build beside `next dev`

`NEXT_DIST_DIR=.next/audit npx next build && NEXT_DIST_DIR=.next/audit npx next start -p 3123` builds and serves without touching the dev server's output.
