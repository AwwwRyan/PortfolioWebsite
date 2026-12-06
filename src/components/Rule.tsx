/**
 * A section's number. On wide screens it sits in the left margin on one
 * vertical ruler that runs through every section. Decoration only.
 */
export function Rule({ n, label }: { n: number; label: string }) {
  return (
    <div className="wrap rule" aria-hidden="true" data-label={label} data-n={n}>
      <span className="rule-n">{String(n).padStart(2, "0")}</span>
    </div>
  );
}
