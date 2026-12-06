"use client";

import { copy, projects } from "@/src/content";
import { FigRelease } from "./FigRelease";
import { FigSecure } from "./FigSecure";
import { FigSitback } from "./FigSitback";
import { FigTerm } from "./FigTerm";

const release = copy.featured.find((f) => f.slug === "sprintops");

/** A diagram where the project has a story to draw, a terminal that opens it otherwise. */
export function Figure({ slug }: { slug: string }) {
  if (slug === "sitback") return <FigSitback />;
  if (slug === "sprintops") return <FigRelease label={release?.alt ?? ""} />;
  if (slug === "secure-doc-converter") return <FigSecure />;
  const p = projects.find((x) => x.slug === slug);
  return p ? <FigTerm key={p.slug} project={p} /> : null;
}
