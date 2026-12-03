/** Two full-bleed bands crossing each other: black band (green text) and yellow band (ink text). Decorative. */
export function Ticker({ a, b }: { a: string; b: string }) {
  const band = (text: string, reverse: boolean) => {
    const run = Array(6).fill(`${text} ✶ `).join("");
    return (
      <div className={`ticker-track ${reverse ? "reverse" : ""}`}>
        <span className="pr-0 whitespace-pre">{run}</span>
        <span className="pr-0 whitespace-pre">{run}</span>
      </div>
    );
  };
  return (
    <div aria-hidden className="relative my-12 h-[110px] overflow-hidden md:my-20">
      <div className="absolute top-[26px] -left-[5%] w-[110%] -rotate-[1.4deg] bg-ink py-2.5 font-mono text-[12px] font-semibold tracking-[0.04em] text-green md:text-[13px]">
        {band(a, false)}
      </div>
      <div className="absolute top-[42px] -left-[5%] w-[110%] rotate-[1.3deg] border-y-2 border-ink bg-yellow py-2 font-mono text-[12px] font-semibold tracking-[0.04em] text-ink md:text-[13px]">
        {band(b, true)}
      </div>
    </div>
  );
}
