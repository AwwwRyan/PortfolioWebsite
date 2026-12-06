/*
 * Arrows drawn on a 7 × 7 pixel grid, so they match the pixel type at any
 * size and stay crisp.
 */

const SHAPES = {
  ne: [
    "..XXXXX",
    ".....XX",
    "....X.X",
    "...X..X",
    "..X...X",
    ".X.....",
    "X......",
  ],
  e: [
    "...X...",
    "....X..",
    ".....X.",
    "XXXXXXX",
    ".....X.",
    "....X..",
    "...X...",
  ],
  w: [
    "...X...",
    "..X....",
    ".X.....",
    "XXXXXXX",
    ".X.....",
    "..X....",
    "...X...",
  ],
} as const;

export type ArrowDir = keyof typeof SHAPES;

// One path per shape, built once.
const PATHS = Object.fromEntries(
  Object.entries(SHAPES).map(([k, rows]) => [
    k,
    rows
      .flatMap((row, y) =>
        [...row].map((ch, x) => (ch === "X" ? `M${x} ${y}h1v1h-1z` : "")),
      )
      .join(""),
  ]),
) as Record<ArrowDir, string>;

export function Arrow({
  dir = "ne",
  size = "md",
}: {
  dir?: ArrowDir;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span className={`arr arr-${size} arr-${dir}`} aria-hidden="true">
      <svg viewBox="0 0 7 7" shapeRendering="crispEdges">
        <path d={PATHS[dir]} fill="currentColor" />
      </svg>
    </span>
  );
}
