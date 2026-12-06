// Single source of truth for all copy on the site and in the terminal.
// Facts come from Aryan's resume (Dec 2026) and the final designs (Final — home / Final — project page).
// Any field starting with "TODO" is hidden on the site; resolve them all before launch.

export type Kind = "product" | "freelance" | "game" | "other";
/** Background colours a card, stamp or post-it may use (see globals.css). */
export type Paint = "white" | "green" | "yellow" | "coral" | "mint";

export interface Project {
  slug: string;
  title: string;
  kind: Kind;
  oneLiner: string;
  description: string;
  stack: string[]; // first three show on the home card
  color?: Paint; // home card colour, default white
  live?: string;
  code?: string | false; // repo URL; false = private repo (no code button); left out = the GitHub profile
  media?: { src: string; alt: string }[]; // up to 3; put files in /public/work/<slug>/
  facts: string[]; // up to 5 fun-fact notes on the project page; start one with "About me:" for the about-me note
  caseStudy: {
    problem: string;
    built: string[];
    results?: string[]; // leave out to hide the section
    next?: string; // leave out to hide the section
  };
}

export const site = {
  name: "Aryan Srivastava",
  role: "Engineer",
  location: "Mumbai, IN",
  timezone: "Asia/Kolkata",
  intro: "Product engineer at NaturalMinds. I build the app, the API behind it, and the agents on top.",
  email: "aryansrivastava.work@gmail.com",
  links: {
    github: "https://github.com/AwwwRyan",
    linkedin: "https://www.linkedin.com/in/aryan-srivastava-/",
    resume: "/resume.pdf", // drop the PDF into /public/resume.pdf
  },
  domain: "aryansrivastava.dev", // used in metadata, sitemap and the OG image
  prompt: "aryan", // terminal prompt: `aryan %`, `aryan/projects %`
};

// Links shown in the footer and the terminal `contact` command.
export const socials = [
  { key: "github", label: "GitHub", href: site.links.github },
  { key: "linkedin", label: "LinkedIn", href: site.links.linkedin },
  { key: "resume", label: "Resume (PDF)", href: site.links.resume },
];

export const projects: Project[] = [
  // ---------- products/ ----------
  {
    slug: "sprintops",
    title: "SprintOps",
    kind: "product",
    oneLiner: "A real-time sprint tracker for a team shipping several products. It replaced Excel and Jira.",
    description:
      "A sprint and task manager for QA and developers across several products: a live spreadsheet-style board, roles, sprints that carry work forward, dashboards and release reports.",
    stack: ["Next.js", "Firebase", "TypeScript", "Tailwind", "TanStack Table", "Tiptap", "Playwright"],
    code: "https://github.com/AwwwRyan/SprintManagement",
    live: "https://release-management-medicpassport.vercel.app/",
    color: "green",
    facts: [
      "My own idea, built solo: nobody asked for it.",
      "Runs on Firebase's free plan. No servers to babysit, no Jira bill.",
      "Edits show up live in every open tab, Notion-style.",
      "Built with Claude Code as my pair programmer.",
      "About me: When I'm not shipping, I'm training for a half marathon: 21.1 km, January 2027.",
    ],
    caseStudy: {
      problem:
        "Sprints at NaturalMinds lived in Excel sheets and Jira. The sheets went stale, Jira cost money the team didn't want to spend, and nobody had one live view of what was in a release or what carried over when a sprint closed.",
      built: [
        "A spreadsheet-style task board that updates live across every open tab, with inline edits, copy and paste across cells, and undo",
        "Admin, QA and Developer roles, enforced in the UI and in the database's security rules",
        "Sprints that carry unfinished tasks forward with their ID, comments, attachments and history",
        "A task panel with rich text, pasted screenshots, comments, an activity log and live presence",
        "A live dashboard and closed-release reports with charts and PDF export",
        "Unit, security-rule and Playwright end-to-end tests, including real-time sync between two browsers",
      ],
      results: [
        "Replaced Excel and Jira for a whole organisation",
        "About 10 people use it every day",
        "Built solo in two weeks, on my own initiative",
        "Costs nothing to run: Firebase's free plan",
      ],
      next:
        "Make it a complete product others can buy: I'm adding MCP servers so AI assistants can read and update features and sprints directly, then packaging it to sell to other teams.",
    },
  },
  // SpotCare and the doctors' AI assistant are company products: mention them only in the changelog, never as projects.
  {
    slug: "accha-sunno",
    title: "Accha Sunno",
    kind: "product",
    oneLiner: "Any PDF, read aloud, fully offline. Built for long walks and runs.",
    description:
      "An Android app that cleans up a PDF's text, turns it into one audio file with the phone's own text-to-speech, and plays it in the background, offline.",
    stack: ["Flutter", "Android TTS", "Syncfusion PDF", "audio_service", "Riverpod", "Hive"],
    code: "https://github.com/AwwwRyan/pdf-to-audio",
    color: "yellow",
    facts: [
      "Built in a weekend, for myself.",
      "Over 140 hours listened so far.",
      "Fully offline: documents never leave the phone.",
      "Has a home-screen widget that works even after the app is closed.",
      "About me: Smart India Hackathon finalist, 2023.",
    ],
    caseStudy: {
      problem:
        "Reading a long PDF means sitting in front of a screen. I wanted to get through documents on long walks and runs instead.",
      built: [
        "A pipeline that pulls the text out and cleans it: drops running headers and footers, turns headings into their own sentences, skips code blocks, rebuilds paragraphs",
        "Speaks it in short chunks with the phone's own text-to-speech and stitches them into one audio file; an interrupted conversion picks up where it stopped",
        "A player with seek, ±10s skips, background playback and follow-along text",
        "A media notification and a home-screen widget that keep working after the app is closed, and resume of the last document",
        "No cloud services and no network calls: everything happens on the phone",
      ],
      results: ["Over 140 hours listened, by me, on walks and runs", "Built solo in a weekend"],
    },
  },
  {
    slug: "secure-doc-converter",
    title: "Secure Doc Converter",
    kind: "product",
    oneLiner: "17 PDF tools that run entirely in your browser. Files never leave your device.",
    description:
      "A PDF toolkit with no server: merge, split, compress, OCR, convert Office files and more, all processed on your own device, so private documents are never uploaded.",
    stack: ["React", "TypeScript", "WebAssembly", "Vite", "pdf-lib", "Tesseract.js", "LibreOffice WASM"],
    code: "https://github.com/AwwwRyan/Secure-Doc-Converter",
    live: "https://secure-doc-converter.vercel.app/",
    facts: [
      "Built in a weekend, because I didn't want to upload my bank statements to sites I couldn't check.",
      "There is no server: open the Network tab and watch nothing upload.",
      "Word, PowerPoint and Excel convert in the browser, through LibreOffice compiled to WebAssembly.",
      "Costs $0 a month to run: static files on Vercel.",
      "About me: Vice Chairperson of TechSpark at Mithibai, 2024.",
    ],
    caseStudy: {
      problem:
        "Online PDF tools upload your files to servers you know nothing about. I didn't want my bank statements and personal documents going to sites I couldn't check, and neither did the people around me.",
      built: [
        "Organise: merge, split, remove, extract, reorder and rotate pages",
        "Optimise: compress, OCR to make scans searchable, and repair damaged files",
        "Convert to PDF: images, HTML, and Word, PowerPoint and Excel through LibreOffice compiled to WebAssembly (a one-time download, cached after)",
        "Edit: watermark, page numbers, crop and rotate; unlock a PDF whose password you know",
        "Everything runs in Web Workers on your device. There is no upload endpoint at all",
      ],
      results: [
        "17 tools live, each one working fully offline in the browser",
        "Used regularly by friends and family: just under 20 people",
        "Built solo in a weekend",
      ],
      next: "Add text, shapes and highlights to a PDF: the annotation tool is next.",
    },
  },

  // ---------- freelance/ ----------
  {
    slug: "shruti-shahu-portfolio",
    title: "Shruti Shahu Portfolio",
    kind: "freelance",
    oneLiner: "A portfolio for a writer and journalist, with an admin panel to keep it current without a developer.",
    description:
      "A full-stack portfolio for Shruti Shahu's writing, editing, marketing and digital journalism work, with a password-protected admin panel for every project, category and testimonial.",
    stack: ["Next.js", "Postgres", "Prisma", "NextAuth", "Vercel Blob", "Tiptap"],
    live: "https://shruti-shahu-portfolio.vercel.app",
    code: "https://github.com/AwwwRyan/ShrutiShahuPortfolio",
    facts: [
      "Designed and built end to end by me, in two weeks.",
      "Shruti updates every page herself, no developer needed.",
      "Categories nest to any depth, like folders.",
      "Videos are embedded from YouTube or Vimeo, not uploaded.",
      "It's live: open it and look around.",
    ],
    caseStudy: {
      problem:
        "Shruti needed one place to show writing, editing, marketing and journalism samples, and a way to keep it up to date without asking a developer each time.",
      built: [
        "Public site with categories, project pages, image galleries and embedded video",
        "Password-protected admin to add, edit, reorder and nest projects and categories",
        "Rich-text project descriptions with Tiptap; images and documents stored on Vercel Blob",
        "Contact form and password reset over email with Resend",
        "Testimonials and an activity log, managed from the admin",
        "Designed and built end to end, shaped by Shruti's feedback",
      ],
      results: [
        "Shruti runs the site herself: new work goes up without me",
        "Over 100 clicks a day after launch",
        "Designed, built and shipped in two weeks",
        "Client feedback: she loves it",
      ],
    },
  },

  // ---------- games/ ----------
  {
    slug: "merge-blast",
    title: "Merge Blast",
    kind: "game",
    oneLiner: "A block-merge puzzle that teaches kids numbers while they play. Offline, for Android.",
    description:
      "A puzzle game made for children to get comfortable with numbers: merge blocks by adding, subtracting, multiplying or dividing, and the sums become the game. There are no levels: the difficulty adapts to how well each child plays.",
    stack: ["Flutter", "Dart", "Riverpod", "AdMob"],
    code: "https://github.com/AwwwRyan/Merge-Blast",
    color: "coral",
    facts: [
      "Made so kids practise numbers without it feeling like homework.",
      "Four maths modes: add, subtract, multiply and divide.",
      "There are no levels: it gets harder the better you play.",
      "Works fully offline, so it is safe to hand to a child.",
      "About me: Organising lead of the LoRRI AI Hackathon 2026, with 1,000+ registrations.",
    ],
    caseStudy: {
      problem:
        "Maths practice for children usually feels like a worksheet. I wanted a game kids would choose to play, where every move quietly makes them work with numbers.",
      built: [
        "Classic mode plus four maths modes: add, subtract, multiply and divide",
        "Difficulty that adapts to each player, so a child is challenged but not lost",
        "A pure-Dart game engine (rules, scoring and a difficulty director), unit-tested apart from the app",
        "A difficulty simulator that plays thousands of games to tune how fast it gets harder",
        "Themes, stats, sound and music; works fully offline",
      ],
      results: [
        "Played by friends and family",
        "No levels: the game simply gets harder the better you play",
        "Built solo in a weekend",
      ],
      next: "Going live on the Play Store soon.",
    },
  },
  {
    slug: "wordsprout",
    title: "WordSprout",
    kind: "game",
    oneLiner: "Guess the word, learn what it means. A Wordle-style game for kids.",
    description:
      "A mobile word-guessing game inspired by Wordle, made for young children: coloured tiles guide each guess, and every round teaches what the word means. Tuition teachers use it with their students. Built in Flutter, with Firebase storing the game data.",
    stack: ["Flutter", "Firebase"],
    code: "https://github.com/AwwwRyan/Wordle",
    facts: [
      "Built solo over two months.",
      "Three tuition teachers use it to teach young students new words.",
      "My cousins play it too.",
      "Not on the Play Store: I share the app with each person directly.",
      "The public repo is an early version; the learning features came later.",
      "About me: When I'm not shipping, I'm training for a half marathon: 21.1 km, January 2027.",
    ],
    caseStudy: {
      problem:
        "Word games are fun, but young children often don't know the words they are guessing. I wanted a game where every round teaches them one.",
      built: [
        "Wordle-style guessing, made for young children",
        "After each guess the tiles flip: green for the right letter in the right place, yellow for a letter in the wrong place, grey for a letter that isn't in the word",
        "Each round shows what the word means, so it teaches a new word",
        "Flutter app with Firebase storing the game data",
      ],
      results: [
        "Used by three tuition teachers to teach young students",
        "Played by my cousins",
        "Built solo over two months",
      ],
    },
  },

  // ---------- other/ (from resume) ----------
  {
    slug: "sitback",
    title: "SitBack",
    kind: "other",
    oneLiner: "An AI agent that negotiates freight with several transporters at once.",
    description:
      "AI freight negotiation agent built on Google Gemini that negotiates with multiple transporters in parallel over several rounds. Prototyped in LangGraph, then refactored to an event-driven async engine, with a FastAPI backend, live WebSocket updates and a weighted scoring engine that ranks transporters; Gemini writes the recommendation for a human to approve.",
    stack: ["Python", "Gemini", "FastAPI", "LangGraph", "WebSockets"],
    live: "https://v0-negotiation-agent-ui.vercel.app/",
    code: "https://github.com/AwwwRyan/LN-Agentic-Hackathon",
    color: "green",
    facts: [
      "Each transporter gets its own negotiation, started the moment its quote arrives.",
      "Up to five rounds per transporter: accept, counter or drop.",
      "Started as a team project. I've taken it over and keep building it.",
      "Gemini writes the recommendation. A human approves it.",
      "About me: By day I'm at NaturalMinds, building AI features doctors use.",
    ],
    caseStudy: {
      problem:
        "When a company needs to move a load from one city to another, several transporters send quotes, and someone has to negotiate with each of them. SitBack does that negotiation for the company, with all of them at once.",
      built: [
        "A Gemini agent that negotiates with every invited transporter in parallel: each quote starts its own negotiation, up to five rounds, ending in accept, counter or drop",
        "Each quote is checked against a market benchmark rate for the route and the budget",
        "Prototyped in LangGraph, then refactored to an event-driven async engine",
        "A weighted score ranks transporters: price 35%, rating 40%, fleet size and experience 25%; poorly rated ones are capped, however cheap",
        "FastAPI backend with live WebSocket updates; Gemini explains the pick, and the client accepts, rejects or pushes one more round",
        "AI and manual modes, plus a simulator of stubborn, aggressive and strategic transporters for testing",
      ],
      results: [
        "The whole negotiation is automated, with every transporter at once",
        "Saves the shipping company the time it spent going back and forth",
        "Quotes are summarised into one view, so picking a transporter is quick",
      ],
    },
  },
  {
    slug: "apnaghar",
    title: "ApnaGhar",
    kind: "other",
    oneLiner: "A rental platform on Spring Boot microservices with a Next.js front end, run in Docker.",
    description:
      "A full-stack rental platform for tenants and landlords: Spring Boot microservices with MySQL and JWT role-based access, a Next.js front end for listings, search and viewings, all running in Docker containers. Built solo to learn Spring Boot, microservices and how they are deployed.",
    stack: ["Spring Boot", "Java", "Next.js", "MySQL", "JWT", "Docker"],
    code: "https://github.com/AwwwRyan/Property-Rental-Management-spring-boot",
    facts: [
      "Built solo, to learn Spring Boot and microservices.",
      "Ran the services in Docker, to learn how microservices are deployed.",
      "Tenants, landlords and admins each get their own permissions.",
      "Eight property types, from villas to shared rooms and PGs.",
      "About me: MCA from NMIMS, CGPA 8.70.",
    ],
    caseStudy: {
      problem:
        "I wanted to learn Spring Boot and microservices properly, from the code to the deployment. A rental platform needed enough moving parts to make that real: listings, search, bookings and different permissions for different users.",
      built: [
        "Spring Boot microservices with MySQL, behind REST APIs",
        "Spring Security with JWT: tenant, landlord and admin roles, with token refresh and password reset",
        "Landlords add, edit and remove listings and manage them from a dashboard",
        "Search by location, price range and availability across eight property types",
        "Viewing appointments: a tenant books, the landlord approves or rejects, and the tenant can cancel",
        "A Next.js front end, with every service run in Docker containers",
      ],
      results: [
        "Built solo, end to end",
        "Learned how microservices are split, secured and deployed with Docker",
      ],
    },
  },
  {
    slug: "course-intel",
    title: "Course Intel",
    kind: "other",
    oneLiner: "Course and placement recommendations for students, using TF-IDF and SVD.",
    description:
      "A placement and course platform for a college: Django REST APIs with token auth for students and admins, a hybrid TF-IDF and SVD engine that recommends courses and placements, and a model that predicts a student's placement chances. An MCA team project; I built the backend on my own.",
    stack: ["Django REST", "Python", "scikit-learn", "TF-IDF", "SVD"],
    code: "https://github.com/AwwwRyan/PlacementManager",
    color: "yellow",
    facts: [
      "An MCA team project. I built the whole backend myself.",
      "A hybrid engine: TF-IDF plus SVD.",
      "Predicts a student's placement chances from CGPA, internships, projects and test scores.",
      "Shown at our college presentations.",
      "About me: AWS Academy, Cloud Architecting.",
    ],
    caseStudy: {
      problem:
        "Students need help choosing courses and preparing for placements, and one generic list doesn't fit everyone. The placement cell also needed one place for companies, drives, tests and notices.",
      built: [
        "Hybrid recommendation engine combining TF-IDF and SVD for personalised course and placement suggestions",
        "A placement predictor: CGPA, internships, projects, skills and aptitude score in, chance of being placed out",
        "Django REST Framework APIs with token auth, for students and admins",
        "Modules for courses, internships, placements, companies, notices, and tests with results and top performers",
        "The backend was mine alone; teammates built the front end",
      ],
      results: [
        "Built the entire backend solo, within a team project",
        "Presented at college as part of my MCA",
      ],
    },
  },
];

export const changelog = [
  {
    version: "v3.0",
    when: "JUN 2026 — NOW",
    type: "Full-time",
    stamp: "green" as Paint,
    title: "NaturalMinds — Associate Software Engineer, AI & Products",
    lines: [
      "+ Role-based access for admins, staff, partners and patients across 3 production apps, 1,000+ users",
      "+ Integrated IoT medical devices for vitals capture during consultations",
      "+ AI assistant doctors use by chat or voice, confirming each change, backed by 56 end-to-end tests",
      "+ Internal sprint management tool used across the company's products",
    ],
  },
  {
    version: "v2.0",
    when: "DEC 2025 — JUN 2026",
    type: "Internship",
    stamp: "yellow" as Paint,
    title: "LogisticsNow — Software Engineer Intern",
    lines: [
      "+ Features across the MyLoRRI and LoRRIBiz Flutter apps (Spot, Settings)",
      "+ Track & Trace (SIM-based, no GPS hardware) and Invoice modules, end to end",
      "+ Organising lead, LoRRI AI Hackathon 2026 — 1,000+ registrations",
    ],
  },
  {
    version: "v1.2",
    when: "JUL — SEP 2024",
    type: "Internship",
    stamp: "coral" as Paint,
    title: "Ermin Automotive — Flutter Developer Intern",
    lines: ["+ 3-month Flutter internship, done alongside the first year of my MCA"],
  },
  {
    version: "v1.1",
    when: "2024 — 2026",
    type: "Masters",
    stamp: "mint" as Paint,
    title: "Master of Computer Applications, MPSTME — NMIMS University",
    lines: ["+ CGPA 8.70", "+ AWS Academy: Cloud Architecting"],
  },
  {
    version: "v1.0",
    when: "2021 — 2024",
    type: "Degree",
    stamp: "mint" as Paint,
    title: "BSc Computer Science, Mithibai College — University of Mumbai",
    lines: ["+ Smart India Hackathon finalist, 2023", "+ Vice Chairperson, TechSpark, 2024"],
  },
];

// Terminal folders experience/ and education/ are generated from these.
export const experience = [
  { file: "naturalminds.md", ref: "v3.0" },
  { file: "logisticsnow.md", ref: "v2.0" },
  { file: "ermin.md", ref: "v1.2" },
];
export const education = [
  { file: "nmims.md", ref: "v1.1" },
  { file: "mithibai.md", ref: "v1.0" },
];

// pkg and ships are the mobile package.json view. layer places each tool in the toolkit's stack diagram; "infra" runs alongside every layer.
export const stackLayers = ["apps", "ai", "services", "data"] as const;
export const dailyDrivers = [
  { key: "A", layer: "apps", name: "Flutter & Dart", use: "Cross-platform apps in production at NaturalMinds and LogisticsNow, and my own with Riverpod.", pkg: "flutter", ships: "naturalminds, lorri" },
  { key: "B", layer: "apps", name: "Next.js + TypeScript", use: "Web apps and internal tools, like the sprint manager.", pkg: "nextjs", ships: "sprintops" },
  { key: "C", layer: "apps", name: "React, Vite & Tailwind", use: "Browser-only tools with Zustand and shadcn, like Secure Doc Converter.", pkg: "react-vite", ships: "secure-doc" },
  { key: "D", layer: "ai", name: "LangGraph & LangChain", use: "Agentic workflows and LLM orchestration. SitBack started in LangGraph.", pkg: "langgraph", ships: "sitback" },
  { key: "E", layer: "ai", name: "OCR & computer vision", use: "PaddleOCR and OpenCV on the server, Tesseract.js in the browser.", pkg: "ocr-vision", ships: "secure-doc" },
  { key: "F", layer: "services", name: "Python & FastAPI", use: "Agents, APIs and WebSockets. SitBack runs on it.", pkg: "fastapi", ships: "sitback" },
  { key: "G", layer: "services", name: "Spring Boot & Java", use: "Microservices with Spring Security and JWT roles, like ApnaGhar.", pkg: "spring-boot", ships: "apnaghar" },
  { key: "H", layer: "services", name: "Django REST Framework", use: "Token-auth APIs and role dashboards, like Course Intel.", pkg: "django-rest", ships: "course-intel" },
  { key: "I", layer: "services", name: "Go", use: "Event ingestion for an open-source product analytics platform.", pkg: "go", ships: "analytics-app" },
  { key: "J", layer: "services", name: "Node.js & Express", use: "Small services behind Docker, Jenkins and GitHub Actions pipelines.", pkg: "express", ships: "microservices" },
  { key: "K", layer: "data", name: "PostgreSQL, MySQL & Firebase", use: "The data behind the apps, from relational schemas to realtime.", pkg: "sql-firebase", ships: "every app" },
  { key: "L", layer: "data", name: "ClickHouse", use: "Event storage and fast queries for the analytics platform.", pkg: "clickhouse", ships: "analytics-app" },
  { key: "M", layer: "infra", name: "Docker, K8s & AWS", use: "Containers and deploys.", pkg: "docker-k8s-aws", ships: "containers" },
  { key: "N", layer: "infra", name: "GitHub Actions, Jenkins & Vercel", use: "Pipelines that test, build and ship on push.", pkg: "ci-cd", ships: "ci, deploys" },
  { key: "O", layer: "infra", name: "Playwright, Vitest & pytest", use: "Unit and end-to-end tests, like the suites in SprintOps and Secure Doc Converter.", pkg: "testing", ships: "sprintops" },
];

// Interface copy: section titles, hints, labels.
export const copy = {
  // Header chips; the letter is also a keyboard shortcut.
  nav: [
    { key: "W", label: "work", href: "/#work" },
    { key: "L", label: "changelog", href: "/#changelog" },
    { key: "C", label: "contact", href: "/#contact" },
    { key: "R", label: "resume", href: site.links.resume },
  ],
  heroRole: "Engineer · mumbai", // typed out under the name
  // Featured section: these two get a live diagram each.
  featured: [
    {
      slug: "sitback",
      title: "sitback — negotiation.run",
      // Home card: 2–3 tappable headlines; each opens to its detail. The full list stays on the project page.
      points: [
        {
          label: "Negotiates with every transporter at once",
          detail: "Each quote starts its own Gemini negotiation, up to five rounds, ending in accept, counter or drop, and is checked against a market benchmark rate for the route and the budget.",
        },
        {
          label: "Ranks the offers and explains the pick",
          detail: "A weighted score (price 35%, rating 40%, fleet size and experience 25%) caps poorly rated transporters however cheap. Gemini explains the pick; the client accepts, rejects or pushes one more round, live over WebSockets.",
        },
        {
          label: "From LangGraph prototype to async engine",
          detail: "Prototyped in LangGraph, then refactored to an event-driven async engine on FastAPI, with AI and manual modes and a simulator of stubborn, aggressive and strategic transporters for testing.",
        },
      ],
    },
    {
      slug: "sprintops",
      title: "sprintops — mcp.run",
      note: "In progress: an MCP server, so AI assistants can read and update features and sprints directly.",
      points: [
        {
          label: "A task board that updates live",
          detail: "Spreadsheet-style, synced across every open tab, with inline edits, copy and paste across cells and undo. Each task opens a panel with rich text, pasted screenshots, comments, an activity log and live presence.",
        },
        {
          label: "Roles and sprints that carry work forward",
          detail: "Admin, QA and Developer roles, enforced in the UI and in the database's security rules. Closing a sprint carries unfinished tasks forward with their ID, comments, attachments and history.",
        },
        {
          label: "Reports, and tested end to end",
          detail: "A live dashboard and closed-release reports with charts and PDF export. Unit, security-rule and Playwright end-to-end tests, including real-time sync between two browsers.",
        },
      ],
      alt: "Illustrative diagram: an AI assistant asks in plain words, SprintOps's MCP server turns each request into a tool call (list_features, update_feature, create_sprint), and the sprint board updates.",
    },
  ],
  figTitles: { "secure-doc-converter": "secure-doc-converter — boundary.run" } as Record<string, string>,
  read: "Read the case",
  highlights: ["highlight", "highlights"], // changelog fold: "1 highlight", "4 highlights"
  heroButtons: { resume: "Resume", email: "Email me", github: "GitHub", linkedin: "LinkedIn" },
  termHint: [
    ["Enter", "run"],
    ["Tab", "complete"],
    ["↑", "history"],
    ["Click", "any name"],
  ],
  termTitle: "aryan — zsh",
  termSize: "96×26",
  termTry: "Try",
  // Crossed tickers under the hero: [ink band, accent band].
  ticker: [
    "PRODUCTS ✶ GAMES ✶ AI AGENTS ✶ FLUTTER ✶ PYTHON ✶ NEXT.JS ✶ SPRING BOOT ✶ DOCKER ✶ AWS",
    "SHIPS WORKING SOFTWARE ✶ MUMBAI ✶ OPEN TO SMALL PROJECTS",
  ],
  sections: {
    featured: { title: "Featured", note: "Two I'd show first: an agent that negotiates for you, and a planning tool AI assistants can drive." },
    work: { title: "Work", note: "Products, games and agents. Point at one to peek; open it for the problem, what I built and how it went." },
    changelog: { title: "Changelog", note: "Where I've worked and studied, newest version first." },
    toolkit: { title: "Toolkit", note: "What I reach for, and where it has shipped." },
  },
  contact: { headline: "Tell me the problem", pixel: "in plain words.", offers: "What I take on", steps: "How it works", form: "new-message.txt" },
  freelance: {
    label: "Freelance — open to small projects",
    offers: [
      { what: "Web apps and internal tools", proof: "Like SprintOps and Secure Doc Converter." },
      { what: "Cross-platform mobile apps", proof: "Flutter apps in production at NaturalMinds and LogisticsNow." },
      { what: "AI agents and assistants", proof: "Like SitBack, an agent that negotiates freight." },
    ],
    steps: [
      "Tell me the problem in plain words.",
      "I reply with a plan and an estimate.",
      "We build in small steps you can see working.",
    ],
  },
  form: {
    orEmail: "Or email directly",
    name: "Name",
    email: "Email",
    message: "Message",
    namePlaceholder: "Priya Shah",
    emailPlaceholder: "priya@company.com",
    messagePlaceholder: "What are you building, or what do you need help with?",
    send: "Send message →",
    sending: "Sending…",
    privacy: "Your details are used only to reply to you.",
    successTitle: "Message sent.",
    successBody: "Thanks. I'll reply to the email address you gave.",
    fixErrors: "Please fix the fields marked below.",
    failed: "Couldn't send right now. Your message is still in the form, or email me directly:",
    errors: {
      name: "Enter your name.",
      email: "Enter a valid email address, like name@example.com.",
      messageShort: "Write at least 10 characters so I know what you need.",
      tooLong: "This is too long. Please shorten it.",
    },
  },
  footer: {
    site: "site",
    elsewhere: "elsewhere",
    hint: "click the big [as]",
  },
  notFoundTitle: "Lost in the filesystem",
  kindLabel: { product: "PRODUCT", freelance: "FREELANCE", game: "GAME", other: "PROJECT" } as Record<Kind, string>,
  project: {
    live: "Live",
    code: "Code on GitHub",
    previous: "previous",
    next: "next",
    spec: "spec.txt",
    notes: "notes.txt",
  },
  caseStudy: {
    problem: "Problem",
    built: "What I built",
    results: "Results",
    next: "What I'd do next",
  },
};

export const easterEggs = {
  hire: "permission granted.",
  // The terminal's window buttons (top left).
  window: {
    maximize: "→ maximized. esc or the yellow square to go back.",
    restore: "→ back to normal size.",
    labels: { close: "Reset terminal", minimize: "Restore terminal size", maximize: "Maximize terminal" },
  },
  run: {
    title: "run --21k",
    lines: ["Tata Mumbai Marathon — half (21.1 km)", "Race day: January 2027", "Status: training"],
  },
};
