# Aryan Srivastava — Portfolio (build brief for Claude Code)

Read this whole file before writing code. It is the source of truth for design and behaviour.
Content lives in `src/content.ts` (provided). Never hard-code copy in components.

Design (v3, Dec 2026): the final designs "Final — home" and "Final — project page" (built from `REDESIGN_PROMPT.md`).
Design (v4, Dec 2026): ported from ryansite (E:
yansite): hairlines, a numbered section rail, flat draggable windows,
live canvas figures, the big pixel [as] footer. Two themes, Blueprint (light) and Night (dark), following the system and toggleable.
Kept from v3: the terminal (and its size), Bricolage headings, the crossed zigzag ticker, the Doto changelog versions, the contact form.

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

## 3. Design (themes, type, components)

All styling lives in `app/globals.css` (ported from ryansite; components in `@layer components`).

- **Themes** on `<html data-theme>`: `blueprint` (blue ink on a drafting grid, pink accent) and `night` (dark, green accent).
  `src/lib/theme.ts` sets it before first paint from the system setting; `ThemeToggle` (nav chip) flips it and stores a choice
  only when it differs from the system, so the site follows the system by default.
- **Tokens** (ryansite names): `--bg --bg-2 --panel --ink --ink-2 --line --soft --faint --hl --on-hl --wash` and terminal
  `--term-bg --term-pane --term-row --term-ink --term-dim --term-ghost --term-hl --term-err --term-amber`. The old Tailwind
  names (`bg-paper`, `text-muted`, `bg-term-hl`…) are mapped onto these in `@theme inline`. Text on `--hl` is `--on-hl`.
- **Type**: headings Bricolage Grotesque (700–800); body Instrument Sans; interface/labels Martian Mono; the `[as]` mark and
  the typed hero role Geist Pixel; changelog versions and toolkit keys Doto 900. Martian Mono lacks `↵ ↗ ├ │`: use ASCII.
- **Components**: `Nav` (chips with W/L/C/R hotkeys + theme chip), `Rule` + `Rail` (numbered section line), `Win` (window,
  draggable on desktop; blueprint draws its dimension line), `Ticker` (two crossed bands), `Footer` + `FootMark`
  (big pixel `[as]`: hover lifts blocks, click knocks it down / blueprint turns it into a compass), `Arrow` (pixel arrows).
- **Figures** (`src/components/figures`, canvas via `useCanvas`, colours read from the theme, one still frame with reduced
  motion): `FigSitback` (negotiation rounds), `FigRelease` (assistant → **MCP server** → sprint board; MCP is the hero box),
  `FigSecure`, and `FigTerm` (a terminal that opens any other project).

## 4. Motion

Rail fill on scroll, sections settle in on entry (view timeline), hero role types itself, tickers scroll, figures animate
while on screen, terminal command typing. Everything off with `prefers-reduced-motion`.

## 5. Page structure

Layout (every page): `Nav`, `<main>`, `Footer` (big `[as]` left; site links, elsewhere links and a "freelance — open to
small projects" email card right).

### Home `/`

1. **Hero** (lg 5/12 + 7/12): name, typed role (`copy.heroRole`), intro, Email me / Resume / GitHub / LinkedIn; right: the
   terminal at full size (`LazyTerminal` + `TerminalShell`), key hints under it.
2. Crossed ticker (`copy.ticker`).
3. **01 Featured**: SitBack and SprintOps, each a figure window + copy (path, title, one-liner, built list, Read the
   case); the second is mirrored. SprintOps shows the MCP "in progress" note.
4. **02 Work** (`WorkBrowser`): folders `products/ games/ other/` (ids `col-<dir>`, outlined by `?cd=projects/<dir>`), rows
   link to `/work/<slug>`; on wide screens a sticky preview window opens whichever row is pointed at or focused.
5. **03 Changelog**: timeline with Doto version stamps, dates, type, org/role and lines.
6. **04 Toolkit**: `dailyDrivers` in a hairline grid.
7. **05 Contact** (`ContactSection`, shared): "Tell me the problem / in plain words.", the email, the form in a window,
   what I take on, how it works.

### Project page `/work/[slug]` (every project)

Path (`~/work/<dir>/<slug>`), title, one-liner, Live / Code; 01 figure window + `spec.txt` + `notes.txt` (facts);
02 case (problem, built, results, next; hidden when missing or TODO); previous/next; `ContactSection`.

### 404

"Lost in the filesystem" and the terminal pre-run with `cd <path>` → `cd: no such file or directory: <path>`.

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
|   |-- products/        sprintops, accha-sunno, secure-doc-converter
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
- Mobile (< 768px): single column; terminal full width with chips ≥ 44px
  (chip row is the main input); screenshots stacked; progress line shows only the active label. No horizontal scroll at 360px
  (`.grid > * { min-width: 0 }`, `overflow-x: clip` on html/body).

## 9. Accessibility and SEO

- Terminal: `role="log"` + `aria-live="polite"` on output, labelled input ("Terminal command"), all actions reachable by
  keyboard and by click. Visible focus ring: 2px `--hl`, offset 2px.
- Everything in the terminal also exists as real HTML on the page or on `/work/[slug]` — search engines and screen
  readers get the full content without using the terminal.
- Metadata per page; Open Graph image `app/opengraph-image.tsx` (Night: the footer's pixel `[as]` bleeding off the right, name, intro, role + site host; `[as]` from `app/fonts/GeistPixel-mark.ttf`, other fonts fetched at
  build, default font if offline). Its URL comes from `siteUrl` (`site.domain`, else `SITE_URL`, else Vercel's production URL),
  so link previews only work once that is the public address. `sitemap.xml`, `robots.txt`, JSON-LD `Person`.
- Contrast AA minimum everywhere, including muted text on paper and terminal muted on pane.

## 10. Do not (anti-patterns)

- No Inter. No purple/indigo. No gradients except the cursor glow. No glassmorphism.
- No pills. Circles only in the project progress line. No emoji. No icon-in-circle feature cards.
- No bento grid, no equal card grids, no centered hero with two buttons.
- No headline with one word swapped into a serif/italic for "flair".
- No fade-up-on-scroll on every element. Motion only as listed in §4 plus cursor blink, command typing, fact peel.
- No clock in the header.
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
- [ ] Both themes: colours only from the theme tokens; follows the system by default.
- [ ] Mobile: chip row usable with one thumb; no horizontal scroll at 360px.
- [ ] Lighthouse: Accessibility 100, SEO 100, Performance ≥ 90; build, typecheck, lint and engine tests pass.
- [ ] No `TODO` left in `src/content.ts` before launch.
