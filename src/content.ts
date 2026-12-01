// Single source of truth for all copy on the site and in the terminal.
// Facts come from Aryan's resume (Dec 2026) and the Figma design.
// Search for "TODO" — every one must be resolved before launch.

export type Kind = "product" | "tool" | "game" | "small";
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
    next: string;
  };
}

export const site = {
  name: "Aryan Srivastava",
  role: "Engineer",
  location: "Mumbai, IN",
  timezone: "Asia/Kolkata",
  intro: "I take messy problems and ship working software: products, tools, games.",
  nameBlock: ["ENGINEER — MUMBAI", "PRODUCTS · TOOLS · GAMES", "NOW AT NATURALMINDS"],
  email: "aryansrivastava.work@gmail.com",
  links: {
    github: "https://github.com/AwwwRyan",
    linkedin: "https://www.linkedin.com/in/aryan-srivastava-/",
    resume: "/resume.pdf", // drop the PDF into /public/resume.pdf
  },
  domain: "", // optional: set when you buy a domain (used in metadata and the OG image)
  prompt: { user: "aryan", host: "mumbai" },
};

export const projects: Project[] = [
  // ---------- products/ ----------
  {
    slug: "release-manager",
    title: "Release Manager",
    kind: "product",
    oneLiner: "Sprint and release tracking, used across NaturalMinds' products.",
    description:
      "An internal sprint management tool that lets QA create sprints and track progress across the company's products.",
    stack: ["Next.js", "TypeScript", "Firebase"],
    status: "in use",
    year: "2026",
    links: {},
    caseStudy: {
      problem: "TODO: what was broken or missing before this tool existed (1–2 sentences).",
      built: [
        "Sprint creation and tracking for QA across multiple products",
        "TODO: 1–2 more concrete things you built (boards, roles, release notes…)",
      ],
      results: ["Used across the company's products", "TODO: any concrete outcome you can share"],
      next: "TODO: what you'd add next.",
    },
  },
  // SpotCare and the doctors' AI assistant are company products: mention them only in the changelog, never as projects.

  // ---------- tools/ ----------
  {
    slug: "pdf-listener",
    title: "PDF Listener",
    kind: "tool",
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
    kind: "tool",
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
    description: "A casual puzzle game: place blocks on a grid and merge matching numbers to clear space.",
    stack: ["Flutter"],
    status: "in progress",
    year: "2026",
    links: {},
    caseStudy: {
      problem: "TODO: why this game — what you wanted to try or learn.",
      built: ["TODO: core mechanics", "TODO: tech challenge you solved (rendering, input, state…)"],
      results: ["TODO"],
      next: "TODO",
    },
  },
  {
    slug: "hodl",
    title: "Hodl",
    kind: "game",
    oneLiner: "Guess the word, learn what it means. A Wordle-style game for kids.",
    description:
      "A mobile word-guessing game inspired by Wordle, made for young children: after each guess the game reveals the word's meaning, so every round teaches a new word.",
    stack: ["Mobile", "TODO: confirm framework (Flutter?)"],
    status: "built",
    year: "2026",
    links: {},
  },

  // ---------- small/ (from resume) ----------
  {
    slug: "sitback",
    title: "SitBack",
    kind: "small",
    oneLiner: "An AI agent that negotiates freight with several transporters at once.",
    description:
      "AI freight negotiation agent built on Google Gemini that negotiates with multiple transporters in parallel over several rounds. Prototyped in LangGraph, then refactored to an event-driven async engine, with a FastAPI backend, live WebSocket updates and a weighted scoring engine that ranks transporters; Gemini writes the recommendation for a human to approve.",
    stack: ["Python", "Gemini", "LangGraph", "FastAPI", "WebSockets"],
    status: "built",
    year: "2026",
    links: {},
    caseStudy: {
      problem: "TODO: 1–2 sentences on why freight negotiation needed automating (who does it today, what's slow).",
      built: [
        "Gemini-powered agent that negotiates with multiple transporters in parallel over several rounds",
        "Prototyped in LangGraph, then refactored to an event-driven async engine",
        "FastAPI backend with live WebSocket updates to follow every negotiation",
        "Weighted scoring engine that ranks transporters; Gemini writes the recommendation, a human approves",
      ],
      howItWorks: "Agent loop per transporter → offers stream over WebSockets → scoring engine ranks → human-in-the-loop approval.",
      results: ["TODO: outcome (demo, savings simulated, rounds to agreement…)"],
      next: "TODO",
    },
  },
  {
    slug: "apnaghar",
    title: "ApnaGhar",
    kind: "small",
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
    kind: "small",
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
    version: "v2.1",
    when: "ALWAYS ON",
    title: "Side projects, mostly after 9 pm",
    lines: [
      "+ Games: Merge Blast, Hodl · Tools: PDF Listener, Secure Doc Converter (live)",
      "~ Some ship, some teach me something. Both count.",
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
];

// Interface copy: section titles, hints, labels.
export const copy = {
  topHint: "TYPE help OR CLICK ANYTHING",
  termHint: ["enter RUN", "TAB AUTOCOMPLETE", "↑ HISTORY", "CLICK ANY FOLDER OR FILE"],
  sections: { work: "Work", changelog: "Changelog", drivers: "Daily drivers", contact: "Contact" },
  contactHeadline: "Got a problem worth solving?",
  builtIn: "Designed and built in Mumbai",
  backToTop: "Back to top ↑",
  notFoundTitle: "Lost in the filesystem",
  placeholderCaption: "SCREENSHOT COMING SOON",
  kindLabel: { product: "PRODUCT", tool: "TOOL", game: "GAME", small: "SMALL BUILD" } as Record<Kind, string>,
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
