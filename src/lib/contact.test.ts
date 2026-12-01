import { test } from "node:test";
import assert from "node:assert/strict";
import { validateContact, readValues, looksLikeBot, LIMITS } from "./contact.ts";

const ok = { name: "Priya", email: "priya@example.com", message: "Need a booking app for my studio." };

test("valid message passes", () => {
  assert.deepEqual(validateContact(ok), {});
});

test("each field reports its own fixable error", () => {
  assert.ok(validateContact({ ...ok, name: "" }).name);
  assert.ok(validateContact({ ...ok, email: "priya@" }).email);
  assert.ok(validateContact({ ...ok, email: "no spaces@x.com" }).email);
  assert.ok(validateContact({ ...ok, message: "hi" }).message);
  assert.ok(validateContact({ ...ok, message: "x".repeat(LIMITS.message + 1) }).message);
  assert.deepEqual(Object.keys(validateContact({ name: "", email: "", message: "" })).sort(), ["email", "message", "name"]);
});

test("values are trimmed and the name stays on one line", () => {
  const fd = new FormData();
  fd.set("name", "  Priya\r\nBcc: x@y.com ");
  fd.set("email", " priya@example.com ");
  fd.set("message", "  hello there  ");
  assert.deepEqual(readValues(fd), { name: "Priya Bcc: x@y.com", email: "priya@example.com", message: "hello there" });
});

test("bots: honeypot or too-fast submit; no timestamp (no JS) is not judged", () => {
  const fd = (o: Record<string, string>) => {
    const d = new FormData();
    for (const [k, v] of Object.entries(o)) d.set(k, v);
    return d;
  };
  const now = 1_000_000;
  assert.equal(looksLikeBot(fd({ website: "spam.biz", t: "1" }), now), true);
  assert.equal(looksLikeBot(fd({ t: String(now - 500) }), now), true);
  assert.equal(looksLikeBot(fd({ t: String(now - 10_000) }), now), false);
  assert.equal(looksLikeBot(fd({}), now), false);
});
