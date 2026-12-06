// Terminal engine: virtual filesystem from content, command parser, paths, autocomplete, suggestions.
// Pure TS, no DOM. The React UI applies `effects`.
import {
  site,
  projects,
  changelog,
  experience,
  education,
  dailyDrivers,
  easterEggs,
  socials,
  copy,
  type Kind,
  type Project,
} from "../content.ts";
import { shownList } from "../lib/text.ts";

export type Tone = "text" | "muted" | "prompt" | "amber";
export interface Seg {
  text: string;
  tone?: Tone;
  run?: string; // clicking runs this command
  href?: string; // clicking follows this link
}
export interface Line {
  segs: Seg[];
  run?: string; // whole row is clickable
  hl?: boolean; // highlighted row (first screen points at projects/)
}
export type Effect =
  | { type: "clear" }
  | { type: "copy"; text: string }
  | { type: "url"; href: string; newTab?: boolean };
export interface Result {
  lines: Line[];
  cwd: string[];
  suggestions: string[];
  effects: Effect[];
}
export interface State {
  cwd: string[];
  history: string[];
  prev?: string[] | null; // previous folder, for `cd -`
}

// ---------- filesystem ----------

interface Base {
  name: string;
  path: string[];
  desc: string;
}
interface FsDir extends Base {
  type: "dir";
  children: FsNode[];
}
interface FsFile extends Base {
  type: "file";
  project?: Project;
  body: () => Line[];
}
export type FsNode = FsDir | FsFile;

export const kindDir: Record<Kind, string> = { product: "products", freelance: "freelance", game: "games", other: "other" };
const kindDesc: Record<Kind, string> = {
  product: "products and tools in use",
  freelance: "client work",
  game: "games",
  other: "other projects",
};

const seg = (text: string, tone?: Tone, extra: Partial<Seg> = {}): Seg => ({ text, tone, ...extra });
const line = (...segs: Seg[]): Line => ({ segs });
const blank = (): Line => line(seg(""));
const pathStr = (p: string[]) => (p.length ? `~/${p.join("/")}` : "~");

function changeLines(ref: string): Line[] {
  const c = changelog.find((x) => x.version === ref);
  if (!c) return [];
  return [
    line(seg(c.version, "prompt"), seg(`  ${c.when}`, "muted")),
    line(seg(c.title)),
    ...c.lines.map((l) => line(seg(l, l.startsWith("~") ? "amber" : "muted"))),
  ];
}

function projectLines(p: Project): Line[] {
  const out = [
    line(seg(copy.kindLabel[p.kind], "muted")),
    line(seg(p.title)),
    line(seg(p.description, "muted")),
  ];
  const stack = shownList(p.stack);
  if (stack.length) out.push(line(seg("stack  ", "muted"), seg(stack.join(" · "))));
  out.push(line(seg("→ ", "muted"), seg(`open ${p.slug}`, "prompt", { run: `open ${p.slug}` })));
  return out;
}

function contactLines(): Line[] {
  return [
    line(seg("email     ", "muted"), seg(site.email, "prompt", { href: `mailto:${site.email}` })),
    ...socials.map((s) =>
      line(
        seg(s.key.padEnd(10), "muted"),
        seg(s.href.startsWith("http") ? s.href : (s.href.split("/").pop() ?? s.href), "text", { href: s.href }),
      ),
    ),
  ];
}

/** Printed by the UI once the clipboard write has actually settled. */
export const copyLine = (ok: boolean): Line =>
  ok
    ? line(seg("✓ copied", "prompt"), seg(" email to clipboard", "muted"))
    : line(seg("copy failed", "amber"), seg(" — the email is shown above", "muted"));

/** ?cd=projects/games, built by hand so slashes stay readable (names are URL-safe slugs). */
export const urlQuery = (cwd: string[]) => (cwd.length ? `?cd=${cwd.join("/")}` : "");

function buildFs(): FsDir {
  const file = (dir: string[], name: string, desc: string, body: () => Line[], project?: Project): FsFile => ({
    type: "file",
    name,
    path: [...dir, name],
    desc,
    body,
    project,
  });
  const dir = (parent: string[], name: string, desc: string, make: (p: string[]) => FsNode[]): FsDir => {
    const path = [...parent, name];
    return { type: "dir", name, path, desc, children: make(path) };
  };
  const titleOf = (ref: string) => changelog.find((c) => c.version === ref)?.title ?? "";

  return {
    type: "dir",
    name: "~",
    path: [],
    desc: "",
    children: [
      dir([], "experience", `${experience.length} roles · AI, products, logistics, mobile`, (p) =>
        experience.map((e) => file(p, e.file, titleOf(e.ref), () => changeLines(e.ref))),
      ),
      dir([], "education", "MCA · NMIMS · BSc CS · Mithibai", (p) =>
        education.map((e) => file(p, e.file, titleOf(e.ref), () => changeLines(e.ref))),
      ),
      dir([], "projects", "products · freelance · games · other", (pp) =>
        (Object.keys(kindDir) as Kind[]).map((k) =>
          dir(pp, kindDir[k], kindDesc[k], (p) =>
            projects
              .filter((x) => x.kind === k)
              .map((x) => file(p, x.slug, x.oneLiner, () => projectLines(x), x)),
          ),
        ),
      ),
      file([], "changelog.md", "career, newest first", () =>
        changelog.flatMap((c, i) => [...(i ? [blank()] : []), ...changeLines(c.version)]),
      ),
      file([], "stack.md", "daily drivers", () =>
        dailyDrivers.map((d) => line(seg(`${d.key}  `, "prompt"), seg(d.name), seg(`  ${d.use}`, "muted"))),
      ),
      file([], "contact.txt", site.email, contactLines),
    ],
  };
}

export const root = buildFs();

function nodeAt(path: string[]): FsNode | null {
  let node: FsNode = root;
  for (const part of path) {
    if (node.type !== "dir") return null;
    const next: FsNode | undefined = node.children.find((c) => c.name.toLowerCase() === part.toLowerCase());
    if (!next) return null;
    node = next;
  }
  return node;
}

/** Resolve a path (case-insensitive, trailing slash optional, ~ . .. supported). */
export function resolve(cwd: string[], arg = ""): FsNode | null {
  let rest = arg.trim();
  let base: string[];
  if (rest.startsWith("~")) {
    base = [];
    rest = rest.slice(1);
  } else if (rest.startsWith("/")) base = [];
  else base = [...cwd];
  for (const part of rest.split("/").filter(Boolean)) {
    if (part === ".") continue;
    if (part === "..") base.pop();
    else base.push(part);
  }
  return nodeAt(base);
}

function allNodes(node: FsNode = root): FsNode[] {
  return node.type === "dir" ? [node, ...node.children.flatMap((c) => allNodes(c))] : [node];
}

/** Find a file anywhere by its name, so `open merge-blast` works from any folder. */
function findFile(name: string): FsFile | null {
  const last = name.toLowerCase().replace(/\/+$/, "").split("/").pop() ?? "";
  return (allNodes().find((n) => n.type === "file" && n.name.toLowerCase() === last) as FsFile) ?? null;
}

export const findProject = (slug: string) => projects.find((p) => p.slug === slug.toLowerCase());


// ---------- rendering helpers ----------

const runFor = (n: FsNode) =>
  n.type === "dir" ? `cd ${pathStr(n.path)}` : n.project ? `open ${n.project.slug}` : `cat ${pathStr(n.path)}`;

function listRows(nodes: FsNode[], hl?: string): Line[] {
  const width = Math.max(...nodes.map((n) => n.name.length + (n.type === "dir" ? 1 : 0)));
  return nodes.map((n) => {
    const label = n.type === "dir" ? `${n.name}/` : n.name;
    return {
      run: runFor(n),
      hl: n.name === hl || undefined,
      segs: [
        seg(n.type === "dir" ? "drwxr-x  " : "-rw-r--  ", "muted"),
        seg(label, n.type === "dir" ? "prompt" : "text"),
        seg(`${" ".repeat(width - label.length)}  ${n.desc}`, "muted"),
      ],
    };
  });
}

function treeRows(dir: FsDir, prefix = ""): Line[] {
  return dir.children.flatMap((c, i) => {
    const last = i === dir.children.length - 1;
    const row: Line = line(
      seg(prefix + (last ? "`-- " : "|-- "), "muted"),
      seg(c.type === "dir" ? `${c.name}/` : c.name, c.type === "dir" ? "prompt" : "text", { run: runFor(c) }),
      seg(c.desc ? `  ${c.desc}` : "", "muted"),
    );
    return c.type === "dir" ? [row, ...treeRows(c, prefix + (last ? "    " : "|   "))] : [row];
  });
}

/** `aryan`, `aryan/projects`, `aryan/projects/games` (the prompt adds " %"). */
export const promptFor = (cwd: string[]) => [site.prompt, ...cwd].join("/");

export function motd(collapsed = false): Line[] {
  if (collapsed) return [line(seg(`${site.name} — ${site.intro}`, "muted"))];
  return [
    line(seg(site.name), seg(` — ${site.role.toLowerCase()} · ${site.location}`, "muted")),
    line(seg("Folders below are clickable. Or type ", "muted"), seg("help", "prompt", { run: "help" }), seg(".", "muted")),
  ];
}

/** First screen: the `ls -l` of ~ that runs on load, with projects/ highlighted. */
export const welcomeCmd = "ls -l";
export const welcomeGhost = "cd projects";
export const welcomeChips = ["cd projects", "open sitback", "cat changelog.md", "contact"];
export const welcomeLines = (): Line[] => listRows(root.children, "projects");

export function bootLines(): Line[] {
  const files = allNodes().filter((n) => n.type === "file").length;
  return [
    line(seg("boot  ", "muted"), seg(`mounting ~ from content (${files} files)`)),
    line(seg("boot  ", "muted"), seg(`indexing ${projects.length} projects`)),
    line(seg("boot  ", "muted"), seg("ready", "prompt")),
  ];
}

// ---------- commands ----------

interface Ctx {
  args: string[];
  raw: string;
  state: State;
}
type Out = Partial<Omit<Result, "cwd">> & { cwd?: string[] };
type Handler = (ctx: Ctx) => Out;

const err = (text: string): Out => ({ lines: [line(seg(text, "amber"))] });

const help: [string, string, boolean][] = [
  ["ls [path]", "list a folder", true],
  ["cd <path>", "change folder (cd .. / cd ~)", false],
  ["tree [path]", "show the whole filesystem", true],
  ["open <project>", "open a project's page", false],
  ["cat <file>", "print a file", false],
  ["whoami", "one-line intro", true],
  ["contact", "email + links, copies the email", true],
  ["resume", "open the PDF", true],
  ["history", "numbered command history", true],
  ["clear", "clear the screen (ctrl+l)", true],
  ["pwd", "print the current folder", true],
  ["echo <text>", "print text", false],
  ["date", "time in Mumbai", true],
];
const helpGroups: [string, string[]][] = [
  ["navigate", ["ls", "cd", "tree", "pwd"]],
  ["read", ["open", "cat", "whoami"]],
  ["reach me", ["contact", "resume"]],
  ["system", ["history", "clear", "echo", "date"]],
];

const commands: Record<string, Handler> = {
  ls: ({ args, state }) => {
    const target = args.find((a) => !a.startsWith("-")) ?? "";
    const node = resolve(state.cwd, target);
    if (!node) return err(`ls: no such file or directory: ${target}`);
    if (node.type === "file") return { lines: listRows([node]) };
    if (!node.children.length) return { lines: [line(seg("(empty) — nothing shipped here yet", "muted"))] };
    return { lines: listRows(node.children) };
  },

  cd: ({ args, state }) => {
    if (args[0] === "-") {
      if (!state.prev) return err("cd: no previous directory");
      args = [pathStr(state.prev)];
    }
    const target = args[0] ?? "~";
    const node = resolve(state.cwd, target);
    if (!node) return err(`cd: no such file or directory: ${target}`);
    if (node.type !== "dir") return err(`cd: not a directory: ${target}`);
    // Every cd shows what is inside, as a tree (same as running `tree` there).
    return { cwd: node.path, lines: [line(seg(pathStr(node.path), "prompt")), ...treeRows(node)] };
  },

  tree: ({ args, state }) => {
    const target = args[0] ?? "";
    const node = resolve(state.cwd, target);
    if (!node) return err(`tree: no such file or directory: ${target}`);
    if (node.type !== "dir") return { lines: listRows([node]) };
    return { lines: [line(seg(pathStr(node.path), "prompt")), ...treeRows(node)] };
  },

  open: ({ args, state }) => {
    const target = args[0];
    if (!target) return err("usage: open <project>");
    if (target.toLowerCase().replace(/\/$/, "") === "work") return { effects: [{ type: "url", href: "/#work" }] };
    const node = resolve(state.cwd, target);
    const f = node?.type === "file" && node.project ? node : findFile(target);
    if (!f?.project) {
      if (node?.type === "dir") return err(`open: ${target}: is a folder, try cd ${target}`);
      return err(`open: no such project: ${target}`);
    }
    // Opens the project's own page (same tab; Back returns to this folder).
    return {
      lines: [line(seg(`→ opening /work/${f.project.slug}`, "muted"))],
      effects: [{ type: "url", href: `/work/${f.project.slug}` }],
      suggestions: ((n) => [...n.slice(0, -1), `cat ${f.name}`, n[n.length - 1]])(nearby(f, state.cwd, 1)),
    };
  },

  cat: ({ args, state }) => {
    const target = args[0];
    if (!target) return err("usage: cat <file>");
    const node = resolve(state.cwd, target) ?? findFile(target);
    if (!node) return err(`cat: no such file or directory: ${target}`);
    if (node.type === "dir") return err(`cat: ${target}: is a directory`);
    return { lines: node.body(), suggestions: nearby(node, state.cwd) };
  },

  whoami: () => ({
    lines: [line(seg(`${site.name}, ${site.role.toLowerCase()} in ${site.location.split(",")[0]}. ${site.intro}`))],
  }),

  contact: () => ({
    lines: contactLines(),
    effects: [{ type: "copy", text: site.email }],
  }),

  resume: () => ({
    lines: [line(seg("→ opening resume.pdf in a new tab", "muted"))],
    effects: [{ type: "url", href: site.links.resume, newTab: true }],
  }),

  help: () => ({
    lines: helpGroups.flatMap(([group, names], gi) => [
      ...(gi ? [blank()] : []),
      line(seg(group.toUpperCase(), "muted")),
      ...names.map((n) => {
        const [usage, desc, runnable] = help.find(([u]) => u.split(" ")[0] === n)!;
        return line(
          seg("  "),
          seg(usage.padEnd(20), "prompt", runnable ? { run: n } : {}),
          seg(desc, "muted"),
        );
      }),
    ]),
  }),

  clear: () => ({ effects: [{ type: "clear" }] }),

  pwd: ({ state }) => ({ lines: [line(seg(pathStr(state.cwd)))] }),

  echo: ({ raw }) => ({ lines: [line(seg(raw.replace(/^\s*echo\s?/i, "")))] }),

  date: () => ({
    lines: [
      line(
        seg(
          new Intl.DateTimeFormat("en-GB", { timeZone: site.timezone, dateStyle: "full", timeStyle: "short" }).format(Date.now()),
        ),
        seg(` (${site.location.split(",")[0]})`, "muted"),
      ),
    ],
  }),

  exit: () => ({ lines: [line(seg("nice try. this shell stays open — ", "muted"), seg("contact", "prompt", { run: "contact" }))] }),

  history: ({ state }) => ({
    lines: state.history.map((h, i) =>
      line(seg(String(i + 1).padStart(4) + "  ", "muted"), seg(h, "text", { run: h })),
    ),
  }),

  sudo: ({ raw }) => {
    if (/^sudo\s+hire\s+aryan$/i.test(raw.trim())) {
      const c = commands.contact({ args: [], raw, state: { cwd: [], history: [] } });
      return { lines: [line(seg(easterEggs.hire, "prompt")), ...(c.lines ?? [])], effects: c.effects };
    }
    return { ...err("sudo: there is exactly one thing you can sudo here"), suggestions: ["sudo hire aryan"] };
  },

  run: ({ args }) => {
    if (args[0] !== "--21k") return err("usage: run --21k");
    const { title, lines } = easterEggs.run;
    const w = Math.max(title.length, ...lines.map((l) => l.length)) + 2;
    const bar = `+${"-".repeat(w)}+`;
    return {
      lines: [
        line(seg(bar, "muted")),
        line(seg("| ", "muted"), seg(title.padEnd(w - 1), "amber"), seg("|", "muted")),
        line(seg(bar, "muted")),
        ...lines.map((l) => line(seg("| ", "muted"), seg(l.padEnd(w - 1)), seg("|", "muted"))),
        line(seg(bar, "muted")),
      ],
    };
  },
};

const commandNames = Object.keys(commands);

export function editDistance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)] as number[]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// ---------- suggestions ----------

function dirSuggestions(cwd: string[]): string[] {
  const node = nodeAt(cwd);
  if (!node || node.type !== "dir") return ["cd ~", "ls", "help"];
  if (!cwd.length) return ["cd projects", "cat changelog.md", "contact"];
  if (!node.children.length) return ["cd ..", "ls ~/projects", "contact"];
  const picks = node.children.slice(0, 2).map((c) =>
    c.type === "dir" ? `cd ${c.name}` : c.project ? `open ${c.name}` : `cat ${c.name}`,
  );
  return [...picks, "cd .."];
}

/**
 * After reading or opening a file: the other files in the same folder, then a way back
 * (cd .. when you are in that folder, otherwise cd into it to see the rest).
 */
function nearby(f: FsFile, cwd: string[], max = 2): string[] {
  const dirPath = f.path.slice(0, -1);
  const dir = nodeAt(dirPath) as FsDir;
  const here = dirPath.join("/") === cwd.join("/");
  const ref = (n: FsFile) => (n.project ? `open ${n.name}` : `cat ${here ? n.name : pathStr(n.path)}`);
  const sibs = dir.children.filter((c): c is FsFile => c.type === "file" && c !== f).slice(0, max).map(ref);
  const back = here ? (cwd.length ? "cd .." : "cd projects") : `cd ${pathStr(dirPath)}`;
  return [...sibs, back];
}

function suggestionsFor(cmd: string, cwd: string[]): string[] {
  switch (cmd) {
    case "ls":
    case "cd":
    case "tree":
    case "clear":
      return dirSuggestions(cwd);
    case "cat":
      return ["ls", "cat changelog.md", "contact"];
    case "help":
      return ["ls", "tree", "whoami", "contact"];
    case "whoami":
      return ["cat changelog.md", "ls ~/projects", "contact"];
    case "contact":
    case "sudo":
      return ["resume", "cat changelog.md", "ls"];
    default:
      return ["ls", "help", "contact"];
  }
}

// ---------- pasted paths ----------

/**
 * A bare path (the site's copyable labels like ~/stack.md, ~/work/sitback, ~/stack/flutter) opens it:
 * folders cd, projects open, files cat. ~/work/... and ~/stack/<tool> mirror the page, not the filesystem.
 */
function goPath(raw: string, state: State): Out {
  const at = (cmd: string, args: string[]) => commands[cmd]({ args, raw: `${cmd} ${args.join(" ")}`, state });
  const parts = raw.replace(/^~?\/?/, "").toLowerCase().split("/").filter(Boolean);
  const [top, ...rest] = parts;
  if (top === "work") {
    const last = rest[rest.length - 1];
    if (!last) return at("open", ["work"]);
    if (last === "featured") return { effects: [{ type: "url", href: "/#featured" }] };
    if (findProject(last)) return at("open", [last]);
    const kind = (Object.keys(kindDir) as Kind[]).find((k) => kindDir[k] === last);
    if (kind) return at("cd", [`~/projects/${kindDir[kind]}`]);
  }
  if (top === "stack" && rest.length === 1) {
    const d = dailyDrivers.find((x) => x.pkg === rest[0]);
    if (d)
      return {
        lines: [line(seg(`${d.key}  `, "prompt"), seg(d.name), seg(`  ${d.use}`, "muted"))],
        suggestions: ["cat stack.md", "ls", "contact"],
      };
  }
  if (top === "404") return { lines: [line(seg("404: the page was lost, the shell wasn't.", "muted"))], suggestions: ["ls", "cd projects", "help"] };
  const node = resolve([], parts.join("/"));
  if (!node) return err(`zsh: no such file or directory: ${raw}`);
  if (node.type === "dir") return at("cd", [pathStr(node.path)]);
  return node.project ? at("open", [node.project.slug]) : at("cat", [pathStr(node.path)]);
}

// ---------- entry points ----------

export function run(input: string, state: State): Result {
  const raw = input.trim();
  const [name = "", ...args] = raw.split(/\s+/);
  const cmd = name.toLowerCase();
  if (!cmd) return { lines: [], cwd: state.cwd, suggestions: dirSuggestions(state.cwd), effects: [] };
  if (cmd.startsWith("~") || cmd.startsWith("/")) {
    const out = goPath(name, state);
    const cwd = out.cwd ?? state.cwd;
    return { lines: out.lines ?? [], cwd, effects: out.effects ?? [], suggestions: (out.suggestions ?? dirSuggestions(cwd)).slice(0, 4) };
  }

  const aliases: Record<string, string> = { ll: "ls", la: "ls", dir: "ls", cls: "clear", logout: "exit", quit: "exit" };
  const handler = commands[aliases[cmd] ?? cmd];
  if (!handler) {
    const closest = commandNames
      .map((c) => [c, editDistance(cmd, c)] as const)
      .sort((a, b) => a[1] - b[1])[0];
    const lines = [line(seg(`zsh: command not found: ${name}`, "amber"))];
    const suggestions = ["help"];
    if (closest && closest[1] <= 2) {
      lines.push(line(seg("did you mean ", "muted"), seg(closest[0], "prompt", { run: closest[0] }), seg("?", "muted")));
      suggestions.unshift(closest[0]);
    }
    lines.push(line(seg("try: ", "muted"), seg("help", "prompt", { run: "help" })));
    return { lines, cwd: state.cwd, suggestions, effects: [] };
  }

  const out = handler({ args, raw, state });
  const cwd = out.cwd ?? state.cwd;
  const effects = out.effects ?? [];
  return {
    lines: out.lines ?? [],
    cwd,
    effects,
    suggestions: (out.suggestions ?? suggestionsFor(cmd, cwd)).slice(0, 4),
  };
}

/** Candidate completions for the whole input line (Tab cycles through them). */
export function complete(input: string, cwd: string[]): string[] {
  const firstSpace = input.search(/\s/);
  if (firstSpace === -1) {
    const pre = input.toLowerCase();
    return commandNames.filter((c) => c.startsWith(pre)).map((c) => `${c} `);
  }
  const cmd = input.slice(0, firstSpace).toLowerCase();
  const cut = input.lastIndexOf(" ") + 1;
  const head = input.slice(0, cut);
  const word = input.slice(cut);
  const slash = word.lastIndexOf("/");
  const dirPart = word.slice(0, slash + 1);
  const pre = word.slice(slash + 1).toLowerCase();

  const dir = resolve(cwd, dirPart || ".");
  const out: string[] = [];
  if (dir?.type === "dir") {
    for (const c of dir.children) {
      if (cmd === "cd" && c.type !== "dir") continue;
      if (c.name.toLowerCase().startsWith(pre)) out.push(head + dirPart + c.name + (c.type === "dir" ? "/" : ""));
    }
  }
  if (cmd === "open" && !dirPart) {
    for (const p of projects) if (p.slug.startsWith(pre)) out.push(head + p.slug);
  }
  return [...new Set(out)];
}

/** Turn ?cd=projects/games into a cwd, if the folder exists. */
export function cwdFromParam(param: string | null): string[] {
  if (!param) return [];
  const node = resolve([], param);
  return node?.type === "dir" ? node.path : [];
}
