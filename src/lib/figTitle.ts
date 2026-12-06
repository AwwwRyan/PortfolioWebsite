import { copy } from "@/src/content";

/** File name in a figure window's title bar. Server-safe (Figure itself is a client component). */
export function figTitle(slug: string) {
  return copy.featured.find((f) => f.slug === slug)?.title ?? copy.figTitles[slug] ?? `${slug} — zsh`;
}
