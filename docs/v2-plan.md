# Portfolio v2 — plan

Status: draft for review. Owner: Aryan. Source of truth for design stays `CLAUDE.md`; this doc covers what changes in v2 and why.
Site today (v1.0.0): one home page (name, interactive terminal, Projects, Changelog, Daily drivers, Contact, footer),
case-study pages at `/work/[slug]`, a terminal 404. All copy lives in `src/content.ts`. Static pages, served by `next start` on Aryan's own VPS and domain (not Vercel).

## 1. Goal

v1 speaks to one reader: a technical visitor who enjoys the terminal, with a plain page below for everyone else.
v2 makes the site work for four kinds of visitor, and makes it easy for each of them to reach Aryan.

| Visitor | Arrives because | Wants to know in 30 seconds | Wants to do next |
|---|---|---|---|
| **Small business owner** | referral, Google, a shared link | Can he build what I need? Has he shipped real things? How do I start? | Describe the problem and ask for a call or a quote |
| **Corporate / engineering lead** | LinkedIn, GitHub, conference or client intro | What does he work on, at what depth, with which stack? | Read a case study, then reach out about a role or a contract |
| **Recruiter / HR** | job posting, LinkedIn search | Current role, experience, location, availability, resume | Download the resume, send an email |
| **Wanderer** | Hacker News, a friend, curiosity | Is this fun? | Play with the terminal, open a game, leave |

Success = each visitor can reach their "next" without typing a command, in at most two clicks from the first screen.

## 2. Already done in v2 (uncommitted)

- First screen fits one viewport on md+ (top bar, name, full terminal; terminal min 420px, hero capped at 1080px).
- Categories (names confirmed): `products/` (Release Manager, PDF Listener, Secure Doc Converter), `games/`, `other/` (SitBack, ApnaGhar, Course Intel). `tools/` and `small/` are gone, in the page and in the terminal filesystem.
- Section "Work" renamed to **Things I've built** (honest for in-progress items, plain for non-technical visitors).
- Changelog: removed the "v2.1 side projects" entry; it now reads as a straight line from education (v1.x) to work (v2.0, v3.0).
- Daily drivers: 4 → 8 entries, all taken from the resume (added LangGraph & LangChain, Spring Boot & Java, Django REST Framework, PostgreSQL/MySQL/Firebase).

## 3. Contact v2

### 3.1 Problem

Clicking the email today copies it and opens `mailto:`. On a laptop without a configured mail client, `mailto:` does nothing
or opens an app the visitor never uses. Small businesses and recruiters lose the thread at exactly the moment they want to act.

### 3.2 What we build

Two ways to reach Aryan, side by side in the Contact section:

**A. A working form** (primary). Fields: name, email, "what do you need?" (short select: *Build something* /
*Hiring* / *Just saying hi*), message. Submit sends the message to Aryan's inbox and shows a confirmation in place.
The selected reason pre-fills the message placeholder so each visitor type gets a relevant prompt.

**B. "Open in your mail app" picker** (secondary). A row of options, each opening a compose window with the address and
a subject pre-filled:
- Gmail — `https://mail.google.com/mail/?view=cm&to=<email>&su=<subject>` (new tab)
- Outlook — `https://outlook.live.com/mail/0/deeplink/compose?to=<email>&subject=<subject>` (new tab)
- Yahoo Mail — `https://compose.mail.yahoo.com/?to=<email>&subject=<subject>` (new tab)
- Default mail app (Apple Mail, etc.) — `mailto:` link
- Copy address — copies, with honest feedback ("copied" / "copy failed")

Each option = a small monochrome brand mark + the name in mono uppercase, underlined on hover (fits the "no pills, no icon-in-circle" rule).
The terminal `contact` command gets the same options as clickable lines.

### 3.3 How the form sends mail

Recommendation: a Next.js **Server Action** posting to **Resend** (transactional email API, free tier 3,000 emails/month).
- The destination address stays on the server, never in the page.
- Spam: hidden honeypot field, minimum time-on-form check, simple per-IP rate limit (Vercel KV not needed at this volume; in-memory per instance is acceptable and documented as a shortcut).
- Validation on the server: required fields, email format, length caps (message ≤ 5,000 chars).
- Failure path: if sending fails, show the error and the mail-app picker so the message is never lost; keep the typed text in the form.

Alternative considered: a hosted form service (Web3Forms / Formspree). Zero server code, but the access key is public,
the branding and spam controls are theirs, and it adds a third-party dependency for ~40 lines of code. Rejected unless
Aryan prefers no API keys at all.

The rest of the site stays statically generated; only the action runs on the server.

### 3.4 Needed from Aryan

1. Which inbox receives form messages (can be different from the public address).
2. A Resend account + API key (stored as `RESEND_API_KEY` in the server's environment, never in the repo). Sending from Resend's
   default sender works immediately; a custom "from" address needs a verified domain later.
3. Whether the public email address should be **shown at all**. If not: the form becomes the only visible channel and the
   mail-app picker is dropped (its compose links would expose the address anyway).

## 4. Per-audience changes

### 4.1 Small business owner — new "Work with me" section

Placed after Projects. Plain language, no stack names in headlines.
- What I can build for you: 3 short lines (e.g. web apps and internal tools, mobile apps, AI assistants and automations) — each tied to a real project from `content.ts` as proof.
- How it works: three steps (tell me the problem → I scope it and reply within N days → we build in small, visible steps).
- One clear call to action into the contact form with *Build something* pre-selected.
- No prices and no client testimonials unless Aryan provides real ones (CLAUDE.md: no fabricated numbers or testimonials).

Needs from Aryan: whether he takes freelance work at all, response time he can commit to, kinds of work he will not take.

### 4.2 Corporate / engineering lead

- Case studies are the main asset. Today three exist and most fields are still `TODO` (hidden on the page). Fill Release Manager and SitBack first.
- Each case study gets a "Stack" and "My role" line near the top (needs a `role` field in content — currently missing).
- Employer products (SitBack excluded) stay in the changelog only, per CLAUDE.md.

### 4.3 Recruiter / HR

- Top bar or name block shows availability in one line (e.g. "OPEN TO ROLES" / "NOT LOOKING") — only if Aryan wants it; currently he is employed at NaturalMinds.
- Resume link visible on the first screen (top bar), not only in Contact and the footer.
- Contact form *Hiring* option.

### 4.4 Wanderer

- Keep the terminal, easter eggs and games as they are; add a `play` hint once games have live links.
- No changes needed beyond the above.

## 5. Fixes carried over from the v1 audit

1. Terminal prints "✓ copied" even when copying failed — fold into 3.2 (honest feedback).
2. `/work/<unknown>` returns 200 instead of 404.
3. 404 terminal can crash on badly encoded URLs (`decodeURIComponent`).
4. Test that no `TODO` text renders.
5. Changelog marker parsing breaks on lines without `+ `/`~ `.
6. Unit test for terminal URL sync.
7. Mobile Lighthouse performance 87 → target 95 (font loading).
8–11. Small cleanups (dead effect, unused tone and exports, social links listed in three places).

## 6. Out of scope for v2

- Visual redesign ("unslop" pass) — later, once the audience direction is settled.
- Blog / writing section.
- Analytics.

## 7. Open questions

1. Public email: show it or hide it? (decides whether the mail-app picker exists)
2. Freelance work for small businesses: yes / no / selectively?
3. Availability line for recruiters: show it, and what does it say?
4. Games (Merge Blast, Hodl): details and screenshots coming from Aryan. No project-type labels: SitBack's one-liner already says it is an AI agent.
5. Resend vs no-API-key hosted form.

## 8. Order of work

1. Contact v2 (form + picker + server action) — highest value for every visitor type.
2. Audit fixes 1–6.
3. "Work with me" section (after answers to Q2).
4. Recruiter tweaks (resume in top bar, availability).
5. Case-study content (blocked on Aryan's write-ups).
6. Performance pass for mobile.
