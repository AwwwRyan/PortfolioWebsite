// Content fields still marked TODO must never render (CLAUDE.md §2).
export function shown(s: string | undefined): string | undefined {
  if (!s) return undefined;
  if (s.trim().startsWith("TODO")) {
    if (process.env.NODE_ENV === "development") console.warn(`[content] hidden TODO field: ${s}`);
    return undefined;
  }
  return s;
}

export const shownList = (xs: string[] | undefined): string[] =>
  (xs ?? []).filter((x) => shown(x) !== undefined);
