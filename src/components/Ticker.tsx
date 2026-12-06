/** The ticker, flattened: one straight ink band with accent separators and a dashed accent rail under it. Decorative. */
export function Ticker({ a, b }: { a: string; b: string }) {
  const words = `${a} ✶ ${b}`.split("✶").map((w) => w.trim()).filter(Boolean);
  const run = (k: number) => (
    <span key={k} className="tape-run">
      {words.map((w, i) => (
        <span key={i}>
          {w}
          <i>✶</i>
        </span>
      ))}
    </span>
  );
  return (
    <div aria-hidden className="tape">
      <div className="tape-band">
        <div className="tape-track">{[run(0), run(1)]}</div>
      </div>
      <div className="tape-rail" />
    </div>
  );
}
