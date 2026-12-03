Redesign my portfolio to match the two attached screenshots exactly:
- `home.png` — the final home page
- `project.png` — the final project page (Release Manager), which is the template for EVERY project page

This prompt overrides CLAUDE.md wherever they differ. When you're done, update CLAUDE.md and src/content.ts so they describe what you built.

Before writing code: read this whole prompt, look at both screenshots closely, then give me a short plan (files you'll touch, components you'll create) and wait for my OK.

---

## 1. Global rules

- **Light mode only.** Delete dark mode completely: the theme toggle, the `theme` terminal command, `[data-theme="dark"]` styles, the pre-paint theme script.
- **No clock, no "Mumbai" in the header.** Remove the live time from the top bar.
- **Readability beats decoration.** Tilts are at most ±2° on post-its and stickers, ±1° on cards with paragraphs. Body text is never smaller than 15px. Every text/background pair passes WCAG AA.

### Tokens

| Token | Value | Use |
|---|---|---|
| paper | `#F1F2EE` | page background, with a 24px dot grid (dots `#BAC4BB`, 1.3px) |
| ink | `#0B0F0C` | text, all outlines, all hard shadows |
| white | `#FFFFFF` | cards, form, footer strip |
| green | `#3DDC84` | primary accent: highlights, current state, "Email me" |
| green-deep | `#1E7A46` | green text on paper (full stop after names, "+" bullets, links) |
| yellow | `#FFD23F` | Contact nav button, stickers |
| post-it yellow | `#FFE066` | post-its |
| post-it mint | `#C8F5D8` | post-its |
| coral | `#FF8A5B` | rare accent only. Home: the Game tag, the Merge Blast card, one terminal window dot, the Ermin version stamp. Project page: one window-frame dot, the 3rd fun-fact note, the "What I'd do next" post-it, the Previous card. Nowhere else. |

No other colours. No gradients (except the cursor glow), no blur shadows, no glass, no emoji.

### Type
- Display / headings: **Bricolage Grotesque** 700–800, tight tracking (−0.03 to −0.055em)
- Body: **Instrument Sans** 400–600
- Labels, buttons, meta: **Martian Mono**, 11–14px, uppercase
- Numbers in stamps (01, v3.0): **Doto** 900

### Shapes
- Outlines: **2px ink**. Hard shadows: `3–4px 3–4px 0 ink` (no blur). Square corners everywhere **except the terminal** (see 2.3).
- **Post-it** component: post-it colour background, NO border, `3px 3px 0 ink` shadow, a translucent white "tape" strip (96×26px) centred on the top edge, tilted −1.5° to +1.5°.
- **Sticker** component: small mono label, ink or green background, 2px outline, tilted −2°.
- **Button**: mono uppercase, 44px tall, 2px outline, `3px 3px 0` shadow; hover lifts (−2px, −2px) with a 5px shadow.

### Logo
`[as]` — "as" in Bricolage 800 (34px) between green-deep brackets `[ ]` (weight 600). No box. Links to `/`. Also use it as the favicon (generate an SVG favicon from the same shapes).

### Header (same on every page)
80px tall, 2px bottom rule. Logo left. Right: three buttons — **Work** (white), **Changelog** (white), **Contact** (yellow). Nothing else.

### Crossed tickers (section breakers)
Two full-bleed bands crossing each other, ~110px total height: one black band with green mono text tilted −1.3° to −1.6°, one yellow band with ink text and 2px top/bottom rules tilted +1.2° to +1.5°. Text scrolls slowly (opposite directions); static with reduced motion. Make it a component that takes two strings.

---

## 2. Home page (`/`) — match `home.png`

### 2.1 Hero (two columns, 5/12 + 7/12, 48px gap)
Left column, top to bottom:
1. Green sticker: **"Engineer — Mumbai"** (nothing else).
2. Name: "Aryan / Srivastava" on two lines, Bricolage 800, `clamp(52px, 5.6vw, 84px)`, green-deep full stop.
3. Yellow post-it with the pitch: **"Product engineer at NaturalMinds. I build the app, the API behind it, and the agents on top."**
4. Three featured project cards (white, outlined, shadow): SitBack (yellow "AI agent" tag), Release Manager (green "Product" tag), Merge Blast (coral "Game" tag). Title + one-liner + tag.
5. Buttons: Resume (PDF) ↓ (black), Email me (green), GitHub, LinkedIn (white).

Right column: the terminal (2.3), with the hint row under it: `Enter run · Tab complete · ↑ history · Click any name` (keywords in green-deep).

### 2.2 Ticker #1 under the hero
"PRODUCTS ✶ GAMES ✶ AI AGENTS ✶ FLUTTER ✶ PYTHON ✶ NEXT.JS ✶ SPRING BOOT ✶ DOCKER ✶ AWS" × "✶ SHIPS WORKING SOFTWARE ✶ MUMBAI ✶ OPEN TO SMALL PROJECTS"

### 2.3 Terminal (the one rounded thing on the site)
- Dark window: outer `#0B0F0C`, radius 16, 8px padding; title bar and body panes `#111915`, radius 8 (inner = outer − padding).
- **Behind it, two tilted layers** with the same radius and a 2px ink outline: green (`translate(10px,10px) rotate(-1.4deg)`) and yellow (`translate(20px,18px) rotate(2.6deg)`). The terminal itself stays straight.
- Title bar: three small dim squares, `aryan — zsh`, `96×26`.
- **Prompt is `aryan %`** (not `aryan@mumbai ~ %`). After `cd projects` it becomes `aryan/projects %`.
- On load it shows: name line, "Folders below are clickable. Or type help.", then `ls -l` output:
  - `experience/` — 3 roles · AI, products, logistics, mobile
  - `education/` — MCA · NMIMS · BSc CS · Mithibai
  - `projects/` — products · games · other (highlighted row)
  - `changelog.md`, `stack.md`, `contact.txt`
- Ghost text `cd projects` after the cursor; a "Try" row of outlined chips: `cd projects`, `open sitback`, `cat changelog.md`, `contact`.
- Keep all terminal behaviour from CLAUDE.md §6 (commands, chips after every output, click-to-run, tab complete, history, URL sync), minus `theme`.

### 2.4 Things I've built (01)
- Section title on a **yellow post-it** with tape, plus a black Doto "01" stamp.
- Three columns starting at different heights: `products/`, `games/`, `other/`, each with a black/green mono sticker label (`products/ · 03`) tilted at a different angle.
- Each project is an outlined card with a hard shadow, tilted ±0.4–1° and nudged left/right a few px (vary per card, deterministic, not random on each render). Title "Name →" (Bricolage 700, 24px), one-liner, stack in small grey mono.
- Card colours (mostly white): Release Manager green, PDF Listener yellow, Secure Doc Converter white · Merge Blast coral, WordSprout white · SitBack green, ApnaGhar white, Course Intel yellow.
- Hover: the card straightens and lifts 4px.

### 2.5 Changelog (02) — newest first
Title on a **mint post-it**. Each entry is a white outlined card (tilted ±0.4–0.5°, stepped in from the left by different amounts): left column = Doto version stamp on a coloured block tilted −3°, dates (mono), type (Job / Internship / Degree); right = title + green "+" lines.
1. **v3.0** · Jun 2026 — Now · Job · *NaturalMinds — Associate Software Engineer, AI & Products* (green stamp) — keep the existing 4 lines.
2. **v2.0** · Dec 2025 — Jun 2026 · Internship · *LogisticsNow — Software Engineer Intern* (yellow stamp) — keep the 3 lines.
3. **NEW: v1.2** · Jul — Sep 2024 · Internship · *Ermin Automotive — Flutter Developer Intern* (coral stamp) — one line: "3-month Flutter internship, done alongside the first year of my MCA".
4. **v1.1** · 2024 — 2026 · Degree · *MCA, MPSTME — NMIMS University* (mint stamp)
5. **v1.0** · 2021 — 2024 · Degree · *BSc Computer Science, Mithibai College* (mint stamp)

### 2.6 Ticker #2 after the changelog
"V3.0 NATURALMINDS ✶ V2.0 LOGISTICSNOW ✶ V1.2 ERMIN AUTOMOTIVE ✶ V1.1 NMIMS ✶ V1.0 MITHIBAI" × "✶ 1,000+ USERS ✶ 56 E2E TESTS ✶ 1,000+ HACKATHON SIGN-UPS ✶ CGPA 8.70"

### 2.7 Daily drivers (03)
Title on a **yellow post-it**. Eight **post-it notes** (alternating yellow / mint), 4 per row on desktop, each with tape, its own tilt (−2.5° to +2.6°) and small vertical offset, `3px 3px 0` shadow, no border. Content: Doto letter A–H, name (Bricolage 800, 26px), one line of use. Keep the existing 8 stacks and lines.

### 2.8 Contact (04) — make this a shared `<ContactSection/>` used on every page
- Title "Got a problem / worth solving?" on a **mint post-it**.
- Left: yellow sticker "Freelance — open to small projects"; three staggered post-its (yellow, mint, yellow) for the offers; the numbered 1-2-3 steps with green square numbers.
- Right: the existing form (white card, 2px outline, `6px 6px 0` **green** shadow; inputs with 2px outline on paper); "Send message →" green button; privacy line.
- Under the form: **"Or email directly"** as a **yellow post-it** (not a black box) with the email in Bricolage 800 and a green-deep underline.

### 2.9 Ticker #3 right before the footer
"LET'S BUILD SOMETHING ✶ ARYANSRIVASTAVA.WORK@GMAIL.COM" × "✶ FLUTTER ✶ PYTHON ✶ NEXT.JS ✶ DOCKER ✶ AWS ✶ LANGGRAPH ✶ SPRING BOOT"

### 2.10 Footer (shared)
White strip with a 2px top rule: name + the same pitch line; columns Site / Elsewhere / Contact; bottom row "© 2026 Aryan Srivastava" and "Back to top ↑". **Remove "Designed and built in Mumbai".**

---

## 3. Project page (`/work/[slug]`) — match `project.png`

Same header, background, footer. Show ONLY what's listed here: **no** "Built for", company, year, stack strip, status, or kind label at the top.

1. **Path** above the title: a small black strip tilted −1.5° showing `aryan / projects / <category> / <slug>` in mono. **Every segment is a link** (dotted underline, turns green on hover): `aryan` → `/`; `projects` → `/#work`; `<category>` → `/#work` with that category column highlighted, AND the terminal opened at that folder (`/?cd=projects/<category>#work`). The last segment is highlighted green, not a link.
2. **Title** (Bricolage 800, `clamp(64px, 8.4vw, 124px)`) with a green-deep full stop.
3. **One-liner** on a yellow post-it.
4. **Buttons:** `Live →` (green) only if the project has a live URL; `Code on GitHub →` (black) linking to https://github.com/AwwwRyan (or the project's own repo if set).
4b. **Fun-fact note stack (desktop only)**, to the right of the title block (hero becomes two columns, 7/12 + 5/12). A stack of 5 post-its (340×300px), each with tape and its own resting tilt (−4° to +3°), offset 6px from the one below. Clicking the stack peels the top note off: it flies up-right (translate(260px,−60px) rotate(24°), fade out, ~450ms spring), revealing the next. A mono hint under it: "Click the note to peel it off · N left". When all are gone, a dashed outline reads "That's all of them. Click to stick them back ↺" and clicking restores the stack. Facts come from a new `facts: string[]` (up to 5) per project in content.ts; the last note can be an "About me" fact. Hidden below 900px wide, and its code is loaded only when `(min-width: 900px) and (pointer: fine)` matches (dynamic import), so phones never download it.
   Release Manager facts: "Built on Next.js and Firebase. No servers to babysit." · "In use across NaturalMinds' products." · "Built with Claude Code as my pair programmer." · "Next up: MCP servers, so AI assistants can plan sprints too." · About me: "When I'm not shipping, I'm training for a half marathon: 21.1 km, January 2027."
5. **Window frame** (white, 2px outline, address bar with three outlined squares — yellow, coral, white — and the project slug), with the same tilted green + yellow layers behind it as the terminal. Inside: a screenshot layout — one tall shot on the left, two stacked on the right, each a white outlined card with a small tilt. Driven by `media` in content.ts (1–3 images). Until images exist, show hatched placeholders labelled "Screenshot 01/02/03". Caption under the frame in mono.
6. **Progress line:** four 56px circles (Doto numbers 01–04, 2px outline, `3px 3px 0` shadow) joined by 3px horizontal lines, labels under each: Problem · What I built · Results · What I'd do next. Clicking a circle scrolls to that section. As the reader scrolls, the circle for the section in view fills green and the lines before it turn solid (later ones stay dashed). Make the bar sticky under the header on desktop.
7. **Sections**, each with its heading on a tilted post-it (Problem yellow, What I built mint, Results yellow, What I'd do next coral) and the content beside it: Problem (paragraph) · What I built (each item a slightly tilted white card with a green "+") · Results (a green card) · What I'd do next (paragraph).
8. **Previous / Next** project cards (tilted ±0.8°; Previous in coral, Next in green).
9. **`<ContactSection/>`** (same as home).
10. **Crossed ticker** ("LET'S BUILD SOMETHING ✶ email" × a strip of all project names), then the footer.

---

## 4. Motion (all off with `prefers-reduced-motion`, and the cursor effect off on touch devices)

1. **Dot grid reacts to the cursor.** One full-page `<canvas>` behind everything draws the 24px dots. Dots within ~150px of the pointer grow up to ~2.5× and fade to green (`#3DDC84`), falling off with distance; a very soft green radial glow (≤12% opacity) follows the pointer. Ease ~200ms, `requestAnimationFrame`, devicePixelRatio-aware, paused when the tab is hidden and while the pointer is over the terminal.
2. **Post-its "slap on" when they enter the viewport** (first time only): start at scale 1.06, rotation = resting tilt + 6°, translateY −12px, opacity 0 → settle to the resting tilt with a small overshoot (spring, ~450ms). The tape strip appears ~120ms after its note. Groups (daily drivers, contact offers) stagger by ~80ms. Applies to post-its and stickers only — not cards, changelog, terminal or text.
3. **Scroll sway:** placed post-its tilt up to ±0.6° in the scroll direction based on scroll velocity and spring back when scrolling stops.
4. Card and button hover lifts as described above. Tickers scroll slowly.
Use IntersectionObserver + CSS transforms (or Motion/Framer Motion if it's already in the project). No scroll-jacking, no fade-up on every element.

---

## 5. Content (src/content.ts)
- Pitch → "Product engineer at NaturalMinds. I build the app, the API behind it, and the agents on top."
- Add the Ermin Automotive changelog entry (v1.2 above).
- Project groups: `products` (Release Manager, PDF Listener, Secure Doc Converter), `games` (Merge Blast, WordSprout), `other` (SitBack, ApnaGhar, Course Intel).
- Projects have NO status field. Add optional `live`, `code`, `media` (array of `{ src, alt }`, up to 3) and `facts` (up to 5 short strings) per project.
- Terminal prompt name: `aryan`.

## 6. Responsive
- Tablet: hero stacks (terminal under the left column); project columns 2-up; daily drivers 2-up.
- Mobile (≤ 768px): single column, 20px margins; tilts halved; post-it titles 40px; terminal full width with chips ≥ 44px tall and the chip row as the main way to use it; screenshot frame shows the shots stacked; progress line becomes 4 small circles without labels (labels under the active one only). No horizontal scroll at 360px.

## 7. Done when
- Both pages match the screenshots side by side at 1440px.
- Light mode only; no dark-mode code left.
- All motion respects reduced motion; the cursor effect never runs on touch.
- Lighthouse Accessibility 100, Performance ≥ 90.
- `npm run build`, lint and typecheck pass.
