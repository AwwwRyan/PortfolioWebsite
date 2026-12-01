# Aryan Srivastava — Portfolio (build brief for Claude Code)

Read this whole file before writing code. It is the source of truth for design and behaviour.
Content lives in `src/content.ts` (provided). Never hard-code copy in components.

Figma reference (desktop, light): https://www.figma.com/design/OvwPiKZXWTTyGCeFI2OG0h — page **"v3 — Terminal"**
(frames 01–04 = terminal states, 05 = below-the-terminal page, plus the name typeface board and the terminal spec note).
Figma covers desktop light only. Mobile, dark mode, project pages, help/error states, 404 and loading are specified
in this file and must be built to the same system.

---

## 1. What we are building

A personal site for **Aryan Srivastava, an engineer** (not "a Flutter developer") who ships products, games and AI agents.

Four audiences, one page (v2 plan: `docs/v2-plan.md`):
- **Technical visitors / engineering leads** use an interactive terminal at the top of the home page (`ls`, `cd`, `open`, `cat`…)
  and read the case studies.
- **Recruiters / HR** never have to type: every name in terminal output is clickable, suggested next commands appear
  as tappable chips, quick links sit on the first screen, and the same content is laid out as a plain page below.
- **Small businesses** find what Aryan builds for clients and a contact form in Contact.
- **Wanderers** play with the terminal and the games.

The terminal is the hero, **not** the whole site.

## 2. Stack

- Next.js (App Router) + TypeScript (strict) + Tailwind CSS
- Fonts via `next/font/google`: **Bricolage Grotesque** (600, 700, 800), **Instrument Sans** (400, 500, 600),
  **Martian Mono** (400, 500), **Doto** (900)
- No UI kit. No animation library unless needed; CSS transitions + one small canvas for the dot grid.
- Static generation everywhere (`generateStaticParams` for project pages). Deploy target: own VPS running `next start` behind Caddy (HTTPS), own domain. Not Vercel; see README.
- Lint + typecheck must pass. Lighthouse: Performance ≥ 95, Accessibility = 100, SEO = 100.

### Content rules

- Projects with no `media` yet render a **placeholder**: `--surface` frame, fixed 16:10 aspect, the project title in
  Bricolage 600 centred in `--muted`, caption `FIG. 0X — SCREENSHOT COMING SOON`. Swapping in real files later must need
  only a `content.ts` edit.
- SpotCare and the doctors' AI assistant are employer products: they appear in the changelog only, never as projects.
- Fields still marked `TODO` in `content.ts` (case-study narratives, Hodl framework) must not render the word "TODO":
  hide the section/field when it starts with "TODO" and log a warning in development.

## 3. Design tokens

Define as CSS variables on `:root` and `[data-theme="dark"]`, map them into Tailwind's theme.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--paper` | `#F1F2EE` | `#0B0F0C` | page background |
| `--surface` | `#FFFFFF` | `#111915` | preview frames, project media |
| `--ink` | `#0B0F0C` | `#E6ECE7` | primary text |
| `--muted` | `#5F665F` | `#8B998F` | secondary text, labels |
| `--rule` | `#D6DBD3` | `#22302A` | 1px hairlines |
| `--accent` | `#1E7A46` | `#3DDC84` | links, active state, indexes, `+` in changelog |
| `--warn` | `#B07A00` | `#F5B400` | `~` lines, placeholders |
| `--grid-line` | `#E2E6DF` | `#162019` | dashed grid lines |
| `--grid-dot` | `#BAC4BB` | `#2C3B32` | grid dots |

Terminal (same in both themes, it is always dark):

| Token | Value | Role |
|---|---|---|
| `--term-bg` | `#0B0F0C` (dark theme: `#060907` + 1px `--rule` border) | outer shell |
| `--term-pane` | `#111915` | title bar + panes |
| `--term-hl` | `#18261E` | hovered / selected output row |
| `--term-text` | `#E4EBE6` | output |
| `--term-muted` | `#6E8377` | perms, descriptions, hints |
| `--term-ghost` | `#3E4F45` | ghost suggestion text |
| `--term-prompt` | `#3DDC84` | prompt user, folders, cursor |
| `--term-amber` | `#F5B400` | warnings, "in progress" |

**Rules:** one accent per theme. No gradients except the cursor glow. No shadows except none. No purple, no glass.

### Type

| Use | Font | Size / line-height / tracking |
|---|---|---|
| Name (home) | Bricolage Grotesque 800 | 128/116, −4.5% (desktop); clamp down to 56 on mobile |
| Section title | Bricolage Grotesque 700 | 72/72, −4% (mobile 44/44) |
| Item title | Bricolage Grotesque 600 | 24–44, −2% to −3% |
| Body | Instrument Sans 400/500 | 15–18, 150% |
| Labels / meta | Martian Mono 400/500 | 11–12, +2% tracking, UPPERCASE |
| Terminal | Martian Mono 400/500 | 14/24 (mobile 12/20) |
| Indexes, versions | Doto 900 | 20–36, +4% — **only** for `(01)`-style indexes and changelog versions |

Martian Mono lacks some glyphs: do **not** use `↵ ↗ ├ │`. Use `enter`, `→`, and ASCII tree (`|--`, `` `-- ``, `|   `).

### Spacing, grid, radius

- Base unit **24px**. Every layout edge snaps to the 24px dot grid. Desktop margins 72px, max content width 1296px.
  Tablet margins 48px, mobile margins 20px.
- Section rhythm: 120–144px between sections desktop, 72–96px mobile.
- **Radius scale: 0 / 8 / 16 only** (plus the phone mock: 40 → 32 → 16).
- **Concentric rule:** `inner radius = outer radius − padding`. Terminal 16 with 8px padding → panes 8;
  preview pane 8 with 8px padding → image 0. Never give a nested element the same radius as its parent.
- Everything else is square with 1px `--rule` hairlines. **No pills.** Buttons are underlined mono text links.

## 4. Background: dot grid + cursor glow

- Full-page fixed background: 24px grid of dashed 1px lines (`2 3` dash) and 1.2px-radius dots at every intersection.
  Render lines with a CSS background, and dots + glow on one `<canvas>` (devicePixelRatio aware).
- Glow only **while the mouse is moving**; when it stops, the glow ebbs out (~1.5s). Never shown at rest.
- It should flow like water, not a ball: a spring-driven trail of soft accent glow follows the cursor with inertia;
  dots within ~170px of the trail grow up to ~3×, fade to `--accent`, get pushed aside and ripple. Throttle with `requestAnimationFrame`.
- Disabled on touch devices, when `prefers-reduced-motion: reduce`, and while the pointer is over the terminal.

## 5. Page structure

### Home `/`

1. **Top bar** (72px, bottom hairline): left `AS` (Doto) + `ARYAN SRIVASTAVA` (mono); centre quick links `PROJECTS  RESUME  WORK WITH ME` (no arrows) (`copy.quickLinks`);
   right theme toggle (`LIGHT / DARK` mono text, current underlined) + live clock `● MUMBAI 18:06 IST` (updates every minute).
2. **Name row**: name (Bricolage 800) left; right-aligned mono block: `ENGINEER — MUMBAI / PRODUCTS · GAMES · AI AGENTS / NOW AT NATURALMINDS`.
   Below `lg` (where the top bar has no centre) the quick links sit under this block instead.
3. **Terminal** (full content width; on md+ the top bar, name and terminal fill exactly one screen, terminal min 420px) + hint row below:
   `enter RUN · TAB AUTOCOMPLETE · ↑ HISTORY · CLICK ANY FOLDER OR FILE`.
4. Below the terminal, the plain page, in this order:
   - **Projects (01)**: three columns `products/ games/ other/`, each item = title + `→` and a one-liner. Click goes to the
     project page if it has one, otherwise opens it in the terminal preview.
   - **Changelog (02)**: career as git log, newest first. Row = Doto version | mono date | title + `+` lines.
   - **Daily drivers (03)**: four columns (two rows), letter `A–H`, name, one line on what it's used for.
   - **Contact (04)**: left column: "Got a problem worth solving?", then the freelance block (three offers, each tied to a
     real project, and three steps) from `copy.freelance`, then links row: GITHUB → LINKEDIN → RESUME (PDF) →.
     Right column: contact form (name, email, message) posting to a server action that sends via Resend (see README;
     honeypot + minimum fill time, no CAPTCHA, no extra mail-app picker); below it, after a hairline, `OR EMAIL DIRECTLY`
     and the email in accent, underlined (click copies + `mailto:`).
   - **Footer**: name + one-line intro; columns SITE / ELSEWHERE / CONTACT; bottom row © year, "Designed and built in Mumbai",
     "Back to top ↑". No giant wordmark.

### Project page `/work/[slug]` (only for projects with `caseStudy` in content)

- Top bar as home, with a breadcrumb in mono: `~/projects/products/release-manager` (each segment links back
  into the terminal at that path: `/?cd=projects/products`).
- Header: kind label (`PRODUCT · IN DAILY USE`), title (Bricolage 700, 72), one-liner, meta row (role, year, stack, status),
  links (LIVE →, CODE →).
- Hero media: surface frame 16, 8px padding, media 8 (concentric). 16:10. Caption in mono `FIG. 01 — …`.
- Body, max 680px text column on a 12-column grid with a sticky mono sidebar of section links:
  **Problem**, **What I built**, **How it works** (optional diagram/screens), **Results**, **What I'd do next**.
- Next / previous project at the bottom (mono, hairline above).

### 404

The terminal, centred, pre-run:
`aryan@mumbai ~ % cd <requested-path>` → `cd: no such file or directory: <requested-path>`
then chips: `ls`, `cd ~`, `open work`. Title "Lost in the filesystem" above in Bricolage 700.

### Loading / first visit

Terminal shows 2–3 boot lines for at most ~400ms total, once per session (sessionStorage), then the motd + prompt.
Never block content; the page below renders immediately. Reduced motion: show final state instantly.

## 6. Terminal behaviour

### Filesystem (generated from `src/content.ts`)

```
~
|-- experience/          one file per role (naturalminds.md, logisticsnow.md)
|-- education/           nmims.md, mithibai.md
|-- projects/
|   |-- products/        release-manager, pdf-listener, secure-doc-converter
|   |-- games/           merge-blast, hodl
|   `-- other/           sitback, apnaghar, course-intel
|-- changelog.md
|-- stack.md
`-- contact.txt
```

### Commands

| Command | Behaviour |
|---|---|
| `ls [-l] [path]` | list folder; `-l` adds perms + one-line descriptions (default view uses `-l`) |
| `cd <path>` / `cd ..` / `cd ~` / `cd` | change directory; prompt shows basename (`aryan@mumbai games %`) |
| `tree [path]` | ASCII tree, folders in accent, descriptions muted |
| `open <project>` | opens preview pane on the right (desktop) / bottom sheet (mobile); prints `→ opened in preview (esc to close)` |
| `cat <file>` | prints a file: role/education details, changelog, stack, contact |
| `whoami` | one-line intro |
| `contact` | prints email + links, copies email to clipboard, prints `✓ copied` |
| `resume` | opens the PDF in a new tab |
| `theme [light\|dark]` | toggles/sets theme |
| `help` | grouped list of commands with one-line descriptions |
| `clear` | clears output (keeps motd collapsed to one line) |
| `history` | numbered history |
| Easter eggs | `sudo hire aryan` → "permission granted." + runs `contact`; `run --21k` → marathon training card (Tata Mumbai Marathon, half, Jan 2027) |

- Unknown command: `zsh: command not found: foo` + `try: help` (chip). Suggest the closest command if edit distance ≤ 2
  (`did you mean ls?`).
- Unknown path: `cd: no such file or directory: foo`. Empty folder: `(empty) — nothing shipped here yet`.
- Paths are case-insensitive; trailing slashes optional; `open merge-blast` works from anywhere (search by slug).

### Prompting at every stage (required)

After every command, render a row of **suggestion chips** under the output: 2–4 context-aware next commands
(e.g. after `ls` at `~`: `cd projects`, `cat changelog.md`, `contact`; inside `games/`: `open merge-blast`, `open hodl`, `cd ..`).
Chips are square, 1px `--term-muted` border, mono 12; clicking runs the command as if typed.
On first load the input contains `ls` as ghost text; `enter` runs it; any key replaces it.

### Interaction details

- Clicked commands (chips, rows, Work links) are **typed into the prompt** (~55–90ms/char, short pause) then run, so the eye can follow;
  typing cancels it, URL restores and reduced motion run instantly. Output itself appears instantly. Cursor is a 9×18 block, blinks at 1s (off for reduced motion).
- Every folder/file/project name in output is a `<button>` (or `<a>` for project pages): hover = `--term-hl` row
  background; click = run the relevant `cd`/`cat`/`open`.
- `Tab` autocompletes commands and paths (cycle on repeat). `↑/↓` history. `Ctrl+L` clears. `Esc` closes preview.
- Clicking anywhere in the terminal focuses the input. The terminal never traps scroll: wheel over output scrolls output
  until its end, then the page.
- Output pane scrolls internally and auto-scrolls to bottom on new output.
- **URL sync:** current directory is mirrored to `?cd=projects/games` and open preview to `&open=merge-blast`
  via `history.replaceState`. Loading such a URL restores that state (run the commands silently, show the result).

### Preview pane

Desktop: slides in from the right inside the terminal (568px wide, pane radius 8, 8px padding, image radius 0).
Content: screenshot/video (or a styled placeholder with fixed aspect and caption), kind label, title (Bricolage 600, 36),
one-liner, links (`OPEN LIVE →`, `CASE STUDY →` if it has a page, `CODE →`). Crossfade 200ms when switching projects.

## 7. Dark mode

- Default: follow `prefers-color-scheme`; toggle in top bar and `theme` command; persist in `localStorage`;
  set `data-theme` before paint (inline script) to avoid a flash.
- Swap tokens only — layouts are identical. The terminal stays dark; in dark theme it gets a 1px `--rule` border
  so it separates from the page.

## 8. Mobile (< 768px) and tablet

- Top bar: `AS` + clock left, theme toggle right; centre quick links hidden (they sit under the name).
- Name: two lines ("Aryan / Srivastava"), clamp size; mono block moves under the name, left-aligned.
- Terminal: full width (20px margins), height ~70vh, font 12/20. Its JS loads on the first move/tap/scroll/key (a static copy of the motd shows until then; deep links load it immediately). Typing works, but the **chip row is the primary input**
  and is always visible above the keyboard: `ls`, `cd ..`, contextual suggestions, `contact`.
- Preview opens as a bottom sheet (top corners radius 16, inner media radius 8 with 8px padding).
- Work: one column, categories stacked with hairlines. Changelog: version + date on one line above the title.
  Daily drivers: two columns. Footer columns stack.
- Tablet: two-column Work and Daily drivers, terminal full width, margins 48px.

## 9. Accessibility and SEO

- Terminal: `role="log"` + `aria-live="polite"` on output, labelled input ("Terminal command"), all actions reachable by
  keyboard and by click. Visible focus ring: 2px `--accent`, offset 2px, square.
- Everything in the terminal also exists as real HTML on the page or on `/work/[slug]` — search engines and screen
  readers get the full content without using the terminal.
- Metadata per page, Open Graph image (name + terminal motif), `sitemap.xml`, `robots.txt`, JSON-LD `Person`.
- Contrast AA minimum everywhere, including muted text on paper and terminal muted on pane.

## 10. Do not (anti-patterns)

- No Inter. No purple/indigo. No gradients except the cursor glow. No glassmorphism.
- No pills or badge chips outside the terminal suggestion row. No emoji. No icon-in-circle feature cards.
- No bento grid, no equal card grids, no centered hero with two buttons.
- No headline with one word swapped into a serif/italic for "flair".
- No fade-up-on-scroll on every element. Motion only for: dot glow, preview crossfade, cursor blink, theme switch, command typing.
- No fake typing delays beyond the command typing above. No fabricated numbers or testimonials — only what's in `content.ts`.

## 11. Build order

1. Tokens, fonts, Tailwind config, theme script + toggle.
2. Dot grid canvas with glow.
3. Home layout (top bar, name row, sections, footer) from `content.ts`, fully static and responsive.
4. Terminal engine (pure TS, unit-tested): virtual FS from content, command parser, path resolution, autocomplete,
   suggestions. Then the React terminal UI + preview pane + URL sync.
5. Project page template + `generateStaticParams`.
6. 404 + first-visit boot.
7. Mobile pass, a11y pass, SEO, Lighthouse.

## 12. Done when

- [ ] Every command in §6 works, with chips after each output; unknown command/path messages match §6.
- [ ] A recruiter can reach every project, the changelog and the email without typing.
- [ ] Deep links (`/?cd=projects/games&open=merge-blast`) restore state; back/forward behave.
- [ ] Light/dark both match the token table; no flash on load.
- [ ] Radii are only 0/8/16 and every nested radius follows the concentric rule.
- [ ] Mobile: chip row usable with one thumb; bottom-sheet preview; no horizontal scroll at 360px.
- [ ] Lighthouse targets in §2 met; typecheck, lint and engine tests pass.
- [ ] No `TODO` left in `src/content.ts` before launch.
