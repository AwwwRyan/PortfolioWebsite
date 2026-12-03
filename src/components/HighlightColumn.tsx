"use client";

import { useEffect } from "react";

/** /?cd=projects/games#work (from a project page's path strip) outlines that column in Things I've built. */
export function HighlightColumn() {
  useEffect(() => {
    const dir = new URLSearchParams(location.search).get("cd")?.match(/^projects\/(\w+)/)?.[1];
    const col = dir && document.getElementById(`col-${dir}`);
    if (col) col.classList.add("outline-[3px]", "outline-dashed", "outline-green-deep");
  }, []);
  return null;
}
