"use client";

import { useEffect } from "react";

/** /?cd=projects/games#work (from a project page's path) outlines that folder in Work. */
export function HighlightColumn() {
  useEffect(() => {
    const dir = new URLSearchParams(location.search).get("cd")?.match(/^projects\/(\w+)/)?.[1];
    const col = dir && document.getElementById(`col-${dir}`);
    if (col) col.classList.add("is-flagged");
  }, []);
  return null;
}
