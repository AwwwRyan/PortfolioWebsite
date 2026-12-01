import { test } from "node:test";
import assert from "node:assert/strict";
import { run, resolve, complete, editDistance, cwdFromParam, type Result } from "./engine.ts";

const at = (cwd: string[] = []) => ({ cwd, history: [] as string[] });
const text = (r: Result) => r.lines.map((l) => l.segs.map((s) => s.text).join("")).join("\n");

test("resolve: case-insensitive, trailing slash, ~ and ..", () => {
  assert.deepEqual(resolve([], "Projects/GAMES/")?.path, ["projects", "games"]);
  assert.deepEqual(resolve(["projects", "games"], "..")?.path, ["projects"]);
  assert.deepEqual(resolve(["projects"], "~")?.path, []);
  assert.deepEqual(resolve(["projects"], "~/experience")?.path, ["experience"]);
  assert.equal(resolve([], "nope"), null);
});

test("ls lists the root with perms and descriptions", () => {
  const r = run("ls", at());
  assert.match(text(r), /drwxr-xr-x\s+projects\//);
  assert.match(text(r), /-rw-r--r--\s+changelog\.md/);
  assert.deepEqual(r.suggestions, ["cd projects", "cat changelog.md", "contact"]);
  assert.equal(r.lines.find((l) => l.segs[1].text === "projects/")?.run, "cd ~/projects");
});

test("cd changes directory and suggests opens inside games/", () => {
  const r = run("cd projects/games", at());
  assert.deepEqual(r.cwd, ["projects", "games"]);
  assert.deepEqual(r.suggestions, ["open merge-blast", "open hodl", "cd .."]);
  assert.deepEqual(run("cd", at(["projects"])).cwd, []);
  assert.deepEqual(run("cd ..", at(["projects", "games"])).cwd, ["projects"]);
});

test("unknown path and command messages", () => {
  assert.equal(text(run("cd foo", at())), "cd: no such file or directory: foo");
  assert.equal(text(run("cd changelog.md", at())), "cd: not a directory: changelog.md");
  const r = run("lss", at());
  assert.match(text(r), /^zsh: command not found: lss\ndid you mean ls\?\ntry: help$/);
  assert.deepEqual(r.suggestions, ["ls", "help"]);
  assert.doesNotMatch(text(run("xyzzyq", at())), /did you mean/);
});

test("open works from anywhere by slug and emits an effect", () => {
  const r = run("open merge-blast", at(["experience"]));
  assert.deepEqual(r.effects, [{ type: "open", slug: "merge-blast" }]);
  assert.match(text(r), /opened in preview/);
  assert.match(text(run("open nothing", at())), /no such project/);
});

test("cat prints files, finds them by name from anywhere", () => {
  assert.match(text(run("cat changelog.md", at())), /NaturalMinds/);
  assert.match(text(run("cat naturalminds.md", at())), /v3\.0/);
  assert.match(text(run("cat ~/projects", at())), /is a directory/);
});

test("contact copies, sudo hire aryan runs contact, run --21k prints card", () => {
  assert.deepEqual(run("contact", at()).effects[0].type, "copy");
  const s = run("sudo hire aryan", at());
  assert.match(text(s), /^permission granted\./);
  assert.equal(s.effects[0].type, "copy");
  assert.match(text(run("run --21k", at())), /Tata Mumbai Marathon/);
});

test("theme, clear, history", () => {
  assert.deepEqual(run("theme dark", at()).effects, [{ type: "theme", value: "dark" }]);
  assert.deepEqual(run("clear", at()).effects, [{ type: "clear" }]);
  assert.match(text(run("history", { cwd: [], history: ["ls", "cd projects"] })), /1 {2}ls\n\s+2 {2}cd projects/);
});

test("every command result carries 2-4 suggestions", () => {
  for (const c of ["ls", "cd projects", "tree", "open hodl", "cat stack.md", "whoami", "contact", "help", "history"]) {
    const n = run(c, at()).suggestions.length;
    assert.ok(n >= 2 && n <= 4, `${c} -> ${n}`);
  }
});

test("tree uses ASCII glyphs only", () => {
  const t = text(run("tree", at()));
  assert.match(t, /\|-- experience\//);
  assert.match(t, /`-- contact\.txt/);
  assert.doesNotMatch(t, /[├│└↵↗]/);
});

test("complete commands and paths, cycling candidates", () => {
  assert.deepEqual(complete("tr", []), ["tree "]);
  assert.deepEqual(complete("cd pro", []), ["cd projects/"]);
  assert.deepEqual(complete("cd projects/g", []), ["cd projects/games/"]);
  assert.deepEqual(complete("cd e", []), ["cd experience/", "cd education/"]);
  assert.deepEqual(complete("open merge", []), ["open merge-blast"]);
  assert.deepEqual(complete("cat ch", []), ["cat changelog.md"]);
});

test("editDistance and URL param", () => {
  assert.equal(editDistance("lss", "ls"), 1);
  assert.equal(editDistance("tre", "tree"), 1);
  assert.deepEqual(cwdFromParam("projects/games"), ["projects", "games"]);
  assert.deepEqual(cwdFromParam("bogus"), []);
});
