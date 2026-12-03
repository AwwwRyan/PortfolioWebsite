// Single source of truth for all copy on the site and in the terminal.
// Facts come from Aryan's resume (Dec 2026) and the final designs (Final — home / Final — project page).
// Any field starting with "TODO" is hidden on the site; resolve them all before launch.

export type Kind = "product" | "game" | "other";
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
  code?: string; // defaults to the GitHub profile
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
  domain: "", // optional: set when you buy a domain (used in metadata and the OG image)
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
    slug: "release-manager",
    title: "Release Manager",
    kind: "product",
    oneLiner: "One place for a whole team to organise and plan product features.",
    description:
      "A tool that helps an organisation organise and plan its product features across the whole team, with sprints QA can create and track.",
    stack: ["Next.js", "Firebase", "TypeScript"],
    color: "green",
    facts: [
      "Built on Next.js and Firebase. No servers to babysit.",
      "In use across NaturalMinds' products.",
      "Built with Claude Code as my pair programmer.",
      "Next up: MCP servers, so AI assistants can plan sprints too.",
      "About me: When I'm not shipping, I'm training for a half marathon: 21.1 km, January 2027.",
    ],
    caseStudy: {
      problem:
        "Planning product features involves the whole team, across several products. It needed one place where everyone could organise that work and see it move.",
      built: [
        "Feature planning for the whole team, organised product by product",
        "Sprint creation and tracking for QA across multiple products",
      ],
      results: ["Used across the company's products."],
      next:
        "Make it a complete product others can buy: I'm adding MCP servers so AI assistants can read and update features and sprints directly, then packaging it to sell to other teams.",
    },
  },
  // SpotCare and the doctors' AI assistant are company products: mention them only in the changelog, never as projects.
  {
    slug: "pdf-listener",
    title: "PDF Listener",
    kind: "product",
    oneLiner: "Any PDF, read aloud. Built for long walks and runs.",
    description: "An Android app that turns PDFs into audio so reading can happen away from a screen.",
    stack: ["Flutter", "TTS", "Android"],
    color: "yellow",
    facts: [
      "Turns any PDF into audio with text-to-speech.",
      "Made for long walks and runs, so reading happens away from a screen.",
      "Written in Flutter, running on Android.",
      "About me: Smart India Hackathon finalist, 2023.",
    ],
    caseStudy: {
      problem:
        "Reading a long PDF means sitting in front of a screen. I wanted to get through documents on long walks and runs instead.",
      built: ["An Android app that reads any PDF aloud with text-to-speech", "Built in Flutter"],
    },
  },
  {
    slug: "secure-doc-converter",
    title: "Secure Doc Converter",
    kind: "product",
    oneLiner: "PDF tools that run entirely in your browser. Files never leave your device.",
    description:
      "A web app for working with PDFs where all processing happens client-side, so documents are never uploaded to a server.",
    stack: ["Web", "Live"],
    live: "https://secure-doc-converter.vercel.app/",
    facts: [
      "Every PDF operation runs inside your browser.",
      "Your files are never uploaded anywhere.",
      "No server holding your documents means nothing to leak.",
      "It's live: open it and try it.",
      "About me: Vice Chairperson of TechSpark at Mithibai, 2024.",
    ],
    caseStudy: {
      problem:
        "Most online PDF tools upload your documents to their servers before they do anything. For private files, that is a risk you shouldn't have to take.",
      built: [
        "PDF tools that run entirely in the browser",
        "Client-side processing, so files never leave the device",
        "Deployed and live on the web",
      ],
    },
  },

  // ---------- games/ ----------
  {
    slug: "merge-blast",
    title: "Merge Blast",
    kind: "game",
    oneLiner: "Block placement meets number merging.",
    description:
      "A puzzle game inspired by Block Blast and number-merging games, built to explore difficulty that adapts to the player in real time.",
    stack: ["Flutter"],
    color: "coral",
    facts: [
      "Inspired by Block Blast and number-merging games.",
      "There are no levels: it gets harder the better you play.",
      "Difficulty adapts within a session, so every new game starts fresh.",
      "Built in Flutter.",
      "About me: Organising lead of the LoRRI AI Hackathon 2026, with 1,000+ registrations.",
    ],
    caseStudy: {
      problem:
        "I wanted to find out how a game can change its difficulty to match the player's skill, while they play, instead of using fixed levels.",
      built: [
        "Block placement and number merging on a grid",
        "Difficulty that adjusts in real time to how well the player is doing",
      ],
      results: [
        "No levels: the game simply gets harder the better you play",
        "Difficulty adapts within each session only, so every new game starts fresh",
      ],
    },
  },
  {
    slug: "wordsprout",
    title: "WordSprout",
    kind: "game",
    oneLiner: "Guess the word, learn what it means. A Wordle-style game for kids.",
    description:
      "A mobile word-guessing game inspired by Wordle, made for young children: after each guess the game reveals the word's meaning, so every round teaches a new word. Built in Flutter, with Firebase storing the game data.",
    stack: ["Flutter", "Firebase"],
    facts: [
      "Inspired by Wordle, made for young children.",
      "Every guess reveals what the word means.",
      "So each round teaches a new word.",
      "Flutter app, with Firebase storing the game data.",
      "About me: When I'm not shipping, I'm training for a half marathon: 21.1 km, January 2027.",
    ],
    caseStudy: {
      problem:
        "Word games are fun, but young children often don't know the words they are guessing. I wanted a game where every round teaches them one.",
      built: [
        "Wordle-style guessing, made for young children",
        "After each guess the game reveals the word's meaning",
        "Flutter app with Firebase storing the game data",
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
    color: "green",
    facts: [
      "Negotiates with several transporters at once, over several rounds.",
      "Started in LangGraph, then rebuilt as an event-driven async engine.",
      "A weighted scoring engine ranks every transporter.",
      "Gemini writes the recommendation. A human approves it.",
      "About me: By day I'm at NaturalMinds, building AI features doctors use.",
    ],
    caseStudy: {
      problem:
        "When a company needs to move a load from one city to another, several transporters send quotes, and someone has to negotiate with each of them. SitBack does that negotiation for the company, with all of them at once.",
      built: [
        "Gemini-powered agent that negotiates with multiple transporters in parallel over several rounds",
        "Prototyped in LangGraph, then refactored to an event-driven async engine",
        "FastAPI backend with live WebSocket updates to follow every negotiation",
        "Weighted scoring engine that ranks transporters; Gemini writes the recommendation, a human approves",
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
    oneLiner: "A rental platform on Spring Boot microservices with a Next.js front end.",
    description:
      "Full-stack rental platform using Spring Boot microservices, MySQL and Spring Security with JWT role-based authorization; REST APIs power a Next.js front end with listings CRUD, search, filtering and property management.",
    stack: ["Spring Boot", "Next.js", "MySQL", "JWT"],
    facts: [
      "Spring Boot microservices behind a Next.js front end.",
      "JWT roles through Spring Security decide who can do what.",
      "Listings with search, filtering and property management.",
      "MySQL holds the data.",
      "About me: MCA from NMIMS, CGPA 8.70.",
    ],
    caseStudy: {
      problem:
        "A rental platform needs listings people can search and filter, property management, and different permissions for different users.",
      built: [
        "Spring Boot microservices with MySQL",
        "Spring Security with JWT role-based authorization",
        "REST APIs powering a Next.js front end with listings, search, filtering and property management",
      ],
    },
  },
  {
    slug: "course-intel",
    title: "Course Intel",
    kind: "other",
    oneLiner: "Placement and course recommendations using TF-IDF + SVD.",
    description:
      "Placement & Course Intelligence Platform: Django REST Framework with token auth and role-specific dashboards, plus a hybrid recommendation engine combining TF-IDF and SVD for personalised course and placement suggestions.",
    stack: ["Django REST", "Python", "TF-IDF", "SVD"],
    color: "yellow",
    facts: [
      "Recommends courses and placements for each student.",
      "A hybrid engine: TF-IDF plus SVD.",
      "Django REST Framework with token auth.",
      "Each role gets its own dashboard.",
      "About me: AWS Academy, Cloud Architecting.",
    ],
    caseStudy: {
      problem:
        "Students need help choosing courses and preparing for placements, and one generic list doesn't fit everyone.",
      built: [
        "Hybrid recommendation engine combining TF-IDF and SVD for personalised suggestions",
        "Django REST Framework API with token auth",
        "Role-specific dashboards",
      ],
    },
  },
];

export const changelog = [
  {
    version: "v3.0",
    when: "JUN 2026 — NOW",
    type: "Job",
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
    type: "Degree",
    stamp: "mint" as Paint,
    title: "MCA, MPSTME — NMIMS University",
    lines: ["+ CGPA 8.70", "+ AWS Academy: Cloud Architecting"],
  },
  {
    version: "v1.0",
    when: "2021 — 2024",
    type: "Degree",
    stamp: "mint" as Paint,
    title: "BSc Computer Science, Mithibai College",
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

export const dailyDrivers = [
  { key: "A", name: "Flutter & Dart", use: "Cross-platform apps in production at NaturalMinds and LogisticsNow." },
  { key: "B", name: "Python & FastAPI", use: "Agents, APIs and WebSockets. SitBack runs on it." },
  { key: "C", name: "Next.js + TypeScript", use: "Web apps and internal tools, like the sprint manager." },
  { key: "D", name: "Docker, K8s & AWS", use: "Containers, deploys and CI with GitHub Actions." },
  { key: "E", name: "LangGraph & LangChain", use: "Agentic workflows and LLM orchestration. SitBack started in LangGraph." },
  { key: "F", name: "Spring Boot & Java", use: "Microservices with Spring Security and JWT roles, like ApnaGhar." },
  { key: "G", name: "Django REST Framework", use: "Token-auth APIs and role dashboards, like Course Intel." },
  { key: "H", name: "PostgreSQL, MySQL & Firebase", use: "The data behind the apps, from relational schemas to realtime." },
];

// Interface copy: section titles, hints, labels.
export const copy = {
  nav: [
    { label: "Work", href: "/#work", paint: "white" as Paint },
    { label: "Changelog", href: "/#changelog", paint: "white" as Paint },
    { label: "Contact", href: "/#contact", paint: "yellow" as Paint },
  ],
  heroSticker: "Engineer — Mumbai",
  // Hero cards: three projects a recruiter should see first.
  featured: [
    { slug: "sitback", tag: "AI agent", paint: "yellow" as Paint, line: "Negotiates freight with several transporters at once." },
    { slug: "release-manager", tag: "Product", paint: "green" as Paint, line: "One place for a whole team to plan product features." },
    { slug: "merge-blast", tag: "Game", paint: "coral" as Paint, line: "Block placement meets number merging. Flutter." },
  ],
  heroButtons: { resume: "Resume (PDF) ↓", email: "Email me", github: "GitHub", linkedin: "LinkedIn" },
  termHint: [
    ["Enter", "run"],
    ["Tab", "complete"],
    ["↑", "history"],
    ["Click", "any name"],
  ],
  termTitle: "aryan — zsh",
  termSize: "96×26",
  termTry: "Try",
  // Crossed tickers: [black band, yellow band]. The project page builds its second band from the project names.
  tickers: {
    hero: [
      "PRODUCTS ✶ GAMES ✶ AI AGENTS ✶ FLUTTER ✶ PYTHON ✶ NEXT.JS ✶ SPRING BOOT ✶ DOCKER ✶ AWS",
      "SHIPS WORKING SOFTWARE ✶ MUMBAI ✶ OPEN TO SMALL PROJECTS",
    ],
    changelog: [
      "V3.0 NATURALMINDS ✶ V2.0 LOGISTICSNOW ✶ V1.2 ERMIN AUTOMOTIVE ✶ V1.1 NMIMS ✶ V1.0 MITHIBAI",
      "1,000+ USERS ✶ 56 E2E TESTS ✶ 1,000+ HACKATHON SIGN-UPS ✶ CGPA 8.70",
    ],
    footer: [
      "LET'S BUILD SOMETHING ✶ ARYANSRIVASTAVA.WORK@GMAIL.COM",
      "FLUTTER ✶ PYTHON ✶ NEXT.JS ✶ DOCKER ✶ AWS ✶ LANGGRAPH ✶ SPRING BOOT",
    ],
  },
  sections: { work: "Things I've built", changelog: "Changelog", drivers: "Daily drivers", contact: "Contact" },
  contactHeadline: "Got a problem worth solving?",
  freelance: {
    label: "Freelance — open to small projects",
    offers: [
      { what: "Web apps and internal tools", proof: "Like Release Manager and Secure Doc Converter." },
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
  backToTop: "Back to top ↑",
  footer: {
    site: "Site",
    elsewhere: "Elsewhere",
    contact: "Say hello",
  },
  notFoundTitle: "Lost in the filesystem",
  kindLabel: { product: "PRODUCT", game: "GAME", other: "PROJECT" } as Record<Kind, string>,
  project: {
    live: "Live →",
    code: "Code on GitHub →",
    previous: "← Previous",
    next: "Next →",
    shot: "Screenshot",
    screens: "Screens",
    comingSoon: "Screenshots coming soon",
    factLabel: "Fact",
    aboutMe: "About me",
    peelHint: "Click the note to peel it off",
    left: "left",
    restack: "That's all of them. Click to stick them back ↺",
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
    close: "close? this terminal is load-bearing. the whole portfolio sits on it.",
    closeTry: "try this instead:",
    minimize: "minimize failed. this terminal only comes in one size: full commitment.",
    maximize: "→ maximized. esc or the green square to go back.",
    restore: "→ back to normal size.",
    labels: { close: "Close terminal", minimize: "Minimize terminal", maximize: "Maximize terminal" },
  },
  run: {
    title: "run --21k",
    lines: ["Tata Mumbai Marathon — half (21.1 km)", "Race day: January 2027", "Status: training"],
  },
};
