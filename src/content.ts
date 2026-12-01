// Single source of truth for all copy on the site and in the terminal.
// Facts come from Aryan's resume (Dec 2026) and the Figma design.
// Any field starting with "TODO" is hidden on the site; resolve them all before launch.

export type Kind = "product" | "game" | "other";
export type Status = "in use" | "live" | "built" | "in progress";

export interface Project {
  slug: string;
  title: string;
  kind: Kind;
  oneLiner: string;
  description: string;
  stack: string[];
  status: Status;
  year: string;
  links: { live?: string; code?: string };
  media?: { src: string; alt: string; caption: string }[]; // put files in /public/work/<slug>/
  caseStudy?: {
    problem: string;
    built: string[];
    howItWorks?: string;
    results: string[];
    next?: string; // leave out to hide the section
  };
}

export const site = {
  name: "Aryan Srivastava",
  role: "Engineer",
  location: "Mumbai, IN",
  timezone: "Asia/Kolkata",
  intro: "I take messy problems and ship working software: products, games and AI agents.",
  nameBlock: ["ENGINEER — MUMBAI", "PRODUCTS · GAMES · AI AGENTS", "NOW AT NATURALMINDS"],
  email: "aryansrivastava.work@gmail.com",
  links: {
    github: "https://github.com/AwwwRyan",
    linkedin: "https://www.linkedin.com/in/aryan-srivastava-/",
    resume: "/resume.pdf", // drop the PDF into /public/resume.pdf
  },
  domain: "", // optional: set when you buy a domain (used in metadata and the OG image)
  prompt: { user: "aryan", host: "mumbai" },
};

// Links shown in Contact, the footer and the terminal `contact` command.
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
    stack: ["Next.js", "TypeScript", "Firebase"],
    status: "in use",
    year: "2026",
    links: {},
    caseStudy: {
      problem: "Planning product features involves the whole team, across several products. It needed one place where everyone could organise that work and see it move.",
      built: [
        "Feature planning for the whole team, organised product by product",
        "Sprint creation and tracking for QA across multiple products",
      ],
      results: ["Used across the company's products"],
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
    stack: ["Flutter", "Text-to-speech", "Android"],
    status: "built",
    year: "2026",
    links: {},
  },
  {
    slug: "secure-doc-converter",
    title: "Secure Doc Converter",
    kind: "product",
    oneLiner: "PDF tools that run entirely in your browser. Files never leave your device.",
    description:
      "A web app for working with PDFs where all processing happens client-side, so documents are never uploaded to a server.",
    stack: ["Web", "Client-side PDF processing", "Vercel"],
    status: "live",
    year: "2026",
    links: { live: "https://secure-doc-converter.vercel.app/" },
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
    status: "in progress",
    year: "2026",
    links: {},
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
    slug: "hodl",
    title: "Hodl",
    kind: "game",
    oneLiner: "Guess the word, learn what it means. A Wordle-style game for kids.",
    description:
      "A mobile word-guessing game inspired by Wordle, made for young children: after each guess the game reveals the word's meaning, so every round teaches a new word. Built in Flutter, with Firebase storing the game data.",
    stack: ["Flutter", "Firebase"],
    status: "built",
    year: "2026",
    links: {},
  },

  // ---------- other/ (from resume) ----------
  {
    slug: "sitback",
    title: "SitBack",
    kind: "other",
    oneLiner: "An AI agent that negotiates freight with several transporters at once.",
    description:
      "AI freight negotiation agent built on Google Gemini that negotiates with multiple transporters in parallel over several rounds. Prototyped in LangGraph, then refactored to an event-driven async engine, with a FastAPI backend, live WebSocket updates and a weighted scoring engine that ranks transporters; Gemini writes the recommendation for a human to approve.",
    stack: ["Python", "Gemini", "LangGraph", "FastAPI", "WebSockets"],
    status: "built",
    year: "2026",
    links: {},
    caseStudy: {
      problem:
        "When a company needs to move a load from one city to another, several transporters send quotes, and someone has to negotiate with each of them. SitBack does that negotiation for the company, with all of them at once.",
      built: [
        "Gemini-powered agent that negotiates with multiple transporters in parallel over several rounds",
        "Prototyped in LangGraph, then refactored to an event-driven async engine",
        "FastAPI backend with live WebSocket updates to follow every negotiation",
        "Weighted scoring engine that ranks transporters; Gemini writes the recommendation, a human approves",
      ],
      howItWorks: "Agent loop per transporter → offers stream over WebSockets → scoring engine ranks → human-in-the-loop approval.",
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
    stack: ["Spring Boot", "MySQL", "JWT", "Next.js"],
    status: "built",
    year: "2026",
    links: {},
  },
  {
    slug: "course-intel",
    title: "Course Intel",
    kind: "other",
    oneLiner: "Placement and course recommendations using TF-IDF + SVD.",
    description:
      "Placement & Course Intelligence Platform: Django REST Framework with token auth and role-specific dashboards, plus a hybrid recommendation engine combining TF-IDF and SVD for personalised course and placement suggestions.",
    stack: ["Django REST Framework", "Python", "TF-IDF", "SVD"],
    status: "built",
    year: "2026",
    links: {},
  },
];

export const changelog = [
  {
    version: "v3.0",
    when: "JUN 2026 — NOW",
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
    title: "LogisticsNow — Software Engineer Intern",
    lines: [
      "+ Features across the MyLoRRI and LoRRIBiz Flutter apps (Spot, Settings)",
      "+ Track & Trace (SIM-based, no GPS hardware) and Invoice modules, end to end",
      "+ Organising lead, LoRRI AI Hackathon 2026 — 1,000+ registrations",
    ],
  },
  {
    version: "v1.1",
    when: "2024 — 2026",
    title: "MCA, MPSTME — NMIMS University",
    lines: ["+ CGPA 8.70", "+ AWS Academy: Cloud Architecting"],
  },
  {
    version: "v1.0",
    when: "2021 — 2024",
    title: "BSc Computer Science, Mithibai College",
    lines: ["+ Smart India Hackathon finalist, 2023", "+ Vice Chairperson, TechSpark, 2024"],
  },
];

// Terminal folders experience/ and education/ are generated from these.
export const experience = [
  { file: "naturalminds.md", ref: "v3.0" },
  { file: "logisticsnow.md", ref: "v2.0" },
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
  termHint: ["enter RUN", "TAB AUTOCOMPLETE", "↑ HISTORY", "CLICK ANY FOLDER OR FILE"],
  sections: { work: "Things I've built", changelog: "Changelog", drivers: "Daily drivers", contact: "Contact" },
  contactHeadline: "Got a problem worth solving?",
  // First-screen shortcuts so recruiters and clients never have to scroll or type.
  quickLinks: [
    { label: "Projects", href: "/#work" },
    { label: "Resume", href: "/resume.pdf", newTab: true },
    { label: "Work with me", href: "/#contact" },
  ],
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
    orEmail: "OR EMAIL DIRECTLY",
    name: "Name",
    email: "Email",
    message: "Message",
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
  builtIn: "Designed and built in Mumbai",
  backToTop: "Back to top ↑",
  notFoundTitle: "Lost in the filesystem",
  placeholderCaption: "SCREENSHOT COMING SOON",
  kindLabel: { product: "PRODUCT", game: "GAME", other: "PROJECT" } as Record<Kind, string>,
  statusLabel: {
    "in use": "IN DAILY USE",
    live: "LIVE",
    built: "BUILT",
    "in progress": "IN PROGRESS",
  } as Record<Status, string>,
  caseStudy: {
    problem: "Problem",
    built: "What I built",
    howItWorks: "How it works",
    results: "Results",
    next: "What I'd do next",
  },
};

export const easterEggs = {
  hire: "permission granted.",
  run: {
    title: "run --21k",
    lines: ["Tata Mumbai Marathon — half (21.1 km)", "Race day: January 2027", "Status: training"],
  },
};
