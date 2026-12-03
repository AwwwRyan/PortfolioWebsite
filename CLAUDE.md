# Aryan Srivastava — Portfolio (build brief for Claude Code)

Read this whole file before writing code. It is the source of truth for design and behaviour.
Content lives in `src/content.ts` (provided). Never hard-code copy in components.

Design (v3, Dec 2026): the final designs "Final — home" and "Final — project page" (built from `REDESIGN_PROMPT.md`).
Post-its, stickers, hard shadows, tilted cards and crossed tickers on a dotted paper background; one dark terminal.
**Light mode only.** The earlier Figma (page "v3 — Terminal") is superseded where it differs.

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
- Lint + typecheck must pass. Lighthouse: Performance ≥ 90, Accessibility = 100, SEO = 100.

### Content rules

- Projects with no `media` render hatched placeholders labelled `SCREENSHOT 01/02/03` in the window frame, caption
  `SCREENSHOTS COMING SOON`. Swapping in real files later needs only a `content.ts` edit.
- SpotCare and the doctors' AI assistant are employer products: they appear in the changelog only, never as projects.
- Fields still marked `TODO` in `content.ts` must not render the word "TODO":
  hide the section/field when it starts with "TODO" and log a warning in development.
- Every project has a page (`caseStudy` required; `results` / `next` optional and hidden when missing) and up to 5
  `facts` (fun-fact notes; one starting with "About me:" gets the ABOUT ME label). Optional `live`, `code`, `media` (1–3
  `{src, alt}`), `color` (home card). No status or year.

## 3. Design tokens (light only)

CSS variables on `:root`, mapped into Tailwind (`bg-paper`, `text-green-deep`, …) in `app/globals.css`.

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F1F2EE` | page background, 24px dot grid (dots `#BAC4BB`, 1.3px) |
| `--ink` | `#0B0F0C` | text, all outlines, all hard shadows |
| `--white` | `#FFFFFF` | cards, form, footer strip |
| `--green` | `#3DDC84` | primary accent: highlights, current state, "Email me" |
| `--green-deep` | `#1E7A46` | green text on paper (full stops after names, `+` bullets, links) |
| `--yellow` | `#FFD23F` | Contact nav button, stickers, card tags |
| `--postit` | `#FFE066` | yellow post-its |
| `--mint` | `#C8F5D8` | mint post-its |
| `--coral` | `#FF8A5B` | rare accent: Game tag, Merge Blast card, one terminal dot, Ermin stamp; on project pages one window dot, the 3rd fact note, the "What I'd do next" post-it, the Previous card |
| `--muted` | `#5F665F` | secondary text, only on white/paper/mint (ink on green, yellow, coral) |

Terminal (always dark): `--term-bg #0B0F0C`, `--term-pane #111915`, `--term-hl #18261E`, `--term-text #E4EBE6`,
`--term-muted #7A9184` (AA on the highlighted row), `--term-ghost #3E4F45`, `--term-prompt #3DDC84`, `--term-amber #F5B400`.

No other colours. No gradients (except the cursor glow), no blur shadows, no glass, no emoji.

### Type

- Display / headings: **Bricolage Grotesque** 700–800, tracking −0.03 to −0.055em. Name `clamp(52px,5.6vw,84px)`;
  project title `clamp(64px,8.4vw,124px)`; names end in a green-deep full stop.
- Body: **Instrument Sans** 400–600, never below 15px.
- Labels, buttons, meta: **Martian Mono** 11–14px uppercase.
- **Doto** 900 only for stamps: changelog versions, A–H, progress circles. Section numbers (01–04) are outlined mono tags like the AI AGENT / PRODUCT / GAME tags (green on yellow post-its, yellow on mint).
- Martian Mono lacks some glyphs: do **not** use `↵ ↗ ├ │`. Use `enter`, `→`, and ASCII tree (`|--`, `` `-- ``, `|   `).

### Shapes (component classes in `globals.css`, inside `@layer components` so utilities can override)

- Outlines 2px ink; hard shadows `3–4px 3–4px 0 ink`. Square corners everywhere except the terminal.
- `.postit` + `paint-*`: no border, `3px 3px 0` shadow, translucent white tape (96×26) on top; tilt via `--tilt`.
- `.sticker`: small mono label, 2px outline, −2°. `.card`: white/painted, 2px outline, 4px shadow.
- `.btn`: mono uppercase, 44px tall, 2px outline, 3px shadow; hover lifts (−2px, −2px) with a 5px shadow.
- Tilts: ±2° post-its and stickers (daily drivers up to ±2.6°), ±1° cards with paragraphs; halved on mobile (`--tilt-k`).
  Per-item tilts are index-based arrays, never random.
- Logo `[as]`: Bricolage 800 "as" between green-deep `[ ]` (600). Also the favicon (`app/icon.svg`).
- Layout: 24px base, margins 72 / 48 / 20px, max content 1296px.

## 4. Background and motion

- `DotGrid`: one fixed canvas, 24px dots. While the mouse moves, dots within ~150px grow up to 2.5× and turn green, a soft
  green glow (≤12%) and a short, faint spring trail follow. Off on touch, with reduced motion, and over `[data-no-glow]` (terminal).
- `PostItMotion`: post-its and stickers "slap on" when they first enter the viewport (scale 1.06, +6°, −12px → rest, spring
  ~450ms, tape 120ms later, groups in `[data-slap-group]` stagger 80ms). Items on screen at load are not animated; the rest slap on once they are 20% of the screen up from the bottom (everything left slaps on when you reach the page end).
  Scroll sway: post-its tilt up to ±0.6° with scroll speed (`--sway`).
- Card/button hover lifts; tickers scroll slowly. Everything off with `prefers-reduced-motion`.

## 5. Page structure

Header on every page (`TopBar`): 80px, sticky, 2px bottom rule, logo left (your name slides in beside it once the page heading scrolls away; hidden < 640px); buttons Work (white), Changelog (white), Contact (yellow).
Crossed tickers (`Ticker a b`): black band (green text, −1.4°) × yellow band (ink, +1.3°), ~110px, decorative.

### Home `/`

1. **Hero** (lg: 5/12 + 7/12, stacks below lg): green sticker "Engineer — Mumbai"; name; pitch on a yellow post-it;
   three featured cards (`copy.featured`: SitBack/AI agent, Release Manager/Product, Merge Blast/Game); buttons
   Resume (PDF) ↓ (black), Email me (green), GitHub, LinkedIn. Right: terminal with green + yellow tilted layers behind it
   (`Layered`), hint row `Enter run · Tab complete · ↑ history · Click any name`.
2. Ticker (`copy.tickers.hero`).
3. **Things I've built (01)**: title on a yellow post-it + outlined number tag; columns `products/ games/ other/` at different
   heights with sticker labels; tilted cards (colour from `project.color`), hover straightens and lifts 4px; every card links
   to `/work/<slug>`. `/?cd=projects/<dir>#work` outlines that column (`HighlightColumn`) and opens the terminal there.
4. **Changelog (02)** on a mint post-it: stepped, tilted white cards; Doto version on a coloured stamp (−3°), dates, type.
5. Ticker (`copy.tickers.changelog`).
6. **Daily drivers (03)** on a yellow post-it: eight post-its (yellow/mint), 4 per row.
7. **`ContactSection`** (shared): mint post-it title "Got a problem worth solving?"; freelance sticker, three offer post-its,
   1-2-3 steps; form in a white card with a green `6px` shadow; "Or email directly" yellow post-it under it.
8. Ticker (`copy.tickers.footer`), then **Footer** on paper (no top rule or top padding; the tickers divide): `[as]` logo + pitch (no name); Site / Elsewhere as tilted white cards with sticker labels and `+` bullets, a yellow "Say hello" email card; a 2px rule, © year and Back to top.

### Project page `/work/[slug]` (every project)

Path strip (`aryan / projects / <category> / <slug>`, −1.5°; aryan → `/`, projects → `/#work`, category →
`/?cd=projects/<category>#work`, slug highlighted) · title · one-liner post-it · `Live →` (green, if `live`) and
`Code on GitHub →` (black, `code` or the GitHub profile). Right (≥900px with a mouse only, loaded by dynamic import):
`FactStack`, 5 notes that peel off on click, then "Click to stick them back ↺". Window frame (`ScreenFrame`) with layers
behind it and 1–3 screenshots. `ProgressLine`: sticky numbered circles, current one green, solid lines behind it.
Sections on post-its (Problem yellow, What I built mint, Results yellow, What I'd do next coral). Previous (coral) /
Next (green) cards, `ContactSection`, ticker (email × project names), footer.

### 404

Header, "Lost in the filesystem", the terminal pre-run with `cd <path>` → `cd: no such file or directory: <path>`,
chips `ls`, `cd ~`, `open work`.

### Loading / first visit

Home shows a static copy of the terminal's first screen (`TerminalShell`); the real terminal loads on the first
move/tap/scroll/key, or immediately for a deep link. Boot lines ≤400ms once per session; reduced motion: instant.

## 6. Terminal behaviour

### Filesystem (generated from `src/content.ts`)

```
~
|-- experience/          one file per role (naturalminds.md, logisticsnow.md, ermin.md)
|-- education/           nmims.md, mithibai.md
|-- projects/
|   |-- products/        release-manager, pdf-listener, secure-doc-converter
|   |-- games/           merge-blast, wordsprout
|   `-- other/           sitback, apnaghar, course-intel
|-- changelog.md
|-- stack.md
`-- contact.txt
```

### Commands

| Command | Behaviour |
|---|---|
| `ls [-l] [path]` | list folder; `-l` adds perms + one-line descriptions (default view uses `-l`) |
| `cd <path>` / `cd ..` / `cd ~` / `cd -` / `cd` | change directory and show it as a tree; prompt is `aryan %`, `aryan/projects %` |
| `tree [path]` | ASCII tree, folders in accent, descriptions muted |
| `open <project>` | goes to the project's page `/work/<slug>` (same tab; Back returns to the folder); prints `→ opening /work/<slug>`. No side panel. |
| `cat <file>` | prints a file: role/education details, changelog, stack, contact |
| `whoami` | one-line intro |
| `contact` | prints email + links, copies email to clipboard, prints `✓ copied` |
| `resume` | opens the PDF in a new tab |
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
(e.g. after `ls` at `~`: `cd projects`, `cat changelog.md`, `contact`; inside `games/`: `open merge-blast`, `open wordsprout`, `cd ..`).
Chips are square, 1px `--term-muted` border, mono 12; clicking runs the command as if typed.
First screen: name line, "Folders below are clickable. Or type help.", then `ls -l` of `~` with `projects/` highlighted;
ghost text `cd projects` (`enter` runs it), Try chips `cd projects`, `open sitback`, `cat changelog.md`, `contact`.
Window chrome: three squares (close coral, minimize, maximize), `aryan — zsh`, `96×26`. Close and minimize print a joke (`easterEggs.window`); maximize really fills the screen (Esc or the square again to restore). Radius 16 outer, 8 panes (concentric).

### Interaction details

- Clicked commands (chips, rows) are **typed into the prompt** (~55–90ms/char, short pause) then run, so the eye can follow;
  typing cancels it, URL restores and reduced motion run instantly. Output itself appears instantly. Cursor is a 9×18 block, blinks at 1s (off for reduced motion).
- Every folder/file/project name in output is a `<button>` (or `<a>` for project pages): hover = `--term-hl` row
  background; click = run the relevant `cd`/`cat`/`open`.
- `Tab` autocompletes commands and paths (cycle on repeat). `↑/↓` history. `Ctrl+L` clears.
- Clicking anywhere in the terminal focuses the input. The terminal never traps scroll: wheel over output scrolls output
  until its end, then the page.
- Output pane scrolls internally and auto-scrolls to bottom on new output.
- **URL sync:** current directory is mirrored to `?cd=projects/games` (old `?open=<slug>` links redirect to the project page)
  via `history.replaceState`. Loading such a URL restores that state (run the commands silently, show the result).

## 8. Responsive

- Tablet: hero stacks (terminal under the left column); project columns 2-up; daily drivers 2-up.
- Mobile (< 768px): single column, 20px margins, tilts halved, post-it titles 40px; terminal full width with chips ≥ 44px
  (chip row is the main input); screenshots stacked; progress line shows only the active label. No horizontal scroll at 360px
  (`.grid > * { min-width: 0 }`, `overflow-x: clip` on html/body).

## 9. Accessibility and SEO

- Terminal: `role="log"` + `aria-live="polite"` on output, labelled input ("Terminal command"), all actions reachable by
  keyboard and by click. Visible focus ring: 2px `--accent`, offset 2px, square.
- Everything in the terminal also exists as real HTML on the page or on `/work/[slug]` — search engines and screen
  readers get the full content without using the terminal.
- Metadata per page; Open Graph image `app/opengraph-image.tsx` (logo, name, pitch post-it, terminal; Bricolage fetched at
  build, default font if offline). Its URL comes from `siteUrl` (`site.domain`, else `SITE_URL`, else Vercel's production URL),
  so link previews only work once that is the public address. `sitemap.xml`, `robots.txt`, JSON-LD `Person`.
- Contrast AA minimum everywhere, including muted text on paper and terminal muted on pane.

## 10. Do not (anti-patterns)

- No Inter. No purple/indigo. No gradients except the cursor glow. No glassmorphism.
- No pills. Circles only in the project progress line. No emoji. No icon-in-circle feature cards.
- No bento grid, no equal card grids, no centered hero with two buttons.
- No headline with one word swapped into a serif/italic for "flair".
- No fade-up-on-scroll on every element. Motion only as listed in §4 plus cursor blink, command typing, fact peel.
- No dark mode, no clock in the header.
- No fake typing delays beyond the command typing above. No fabricated numbers or testimonials — only what's in `content.ts`.

## 11. Build order

1. Tokens, fonts, Tailwind config, component classes.
2. Dot grid canvas with glow.
3. Home layout (top bar, name row, sections, footer) from `content.ts`, fully static and responsive.
4. Terminal engine (pure TS, unit-tested): virtual FS from content, command parser, path resolution, autocomplete,
   suggestions. Then the React terminal UI + URL sync.
5. Project page template + `generateStaticParams`.
6. 404 + first-visit boot.
7. Mobile pass, a11y pass, SEO, Lighthouse.

## 12. Done when

- [ ] Every command in §6 works, with chips after each output; unknown command/path messages match §6.
- [ ] A recruiter can reach every project, the changelog and the email without typing.
- [ ] Deep links (`/?cd=projects/games`) restore state; back/forward behave.
- [ ] Light only; colours only from the token table.
- [ ] Square corners except the terminal (16 → 8) and the progress circles.
- [ ] Mobile: chip row usable with one thumb; no horizontal scroll at 360px.
- [ ] Lighthouse: Accessibility 100, SEO 100, Performance ≥ 90; build, typecheck, lint and engine tests pass.
- [ ] No `TODO` left in `src/content.ts` before launch.
