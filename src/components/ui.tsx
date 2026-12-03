import type { CSSProperties, ReactNode } from "react";
import type { Paint } from "@/src/content";

/** Resting tilt for .tilt / .postit / .sticker (halved on mobile by --tilt-k). */
export const tilt = (deg: number, extra: CSSProperties = {}) => ({ "--tilt": `${deg}deg`, ...extra }) as CSSProperties;

/** Section title on a taped post-it, with a black Doto stamp: "Things I've built (01)". */
export function SectionTitle({
  id,
  index,
  title,
  paint,
  deg,
}: {
  id: string;
  index: string;
  title: string;
  paint: Paint;
  deg: number;
}) {
  return (
    <div className={`postit paint-${paint} mb-12 inline-flex items-start gap-4 px-5 pt-5 pb-4 md:mb-16 md:px-7 md:pt-6`} style={tilt(deg)}>
      <h2
        id={id}
        className="font-display max-w-[11ch] text-[40px] leading-[0.95] font-extrabold tracking-[-0.045em] md:text-[56px]"
      >
        {title}
      </h2>
      <span className={`label mt-1.5 shrink-0 border-2 border-ink px-2 py-0.5 font-semibold md:mt-2.5 ${paint === "mint" ? "paint-yellow" : "paint-green"}`}>
        {index}
      </span>
    </div>
  );
}

/** Green + yellow outlined layers tilted behind the terminal and the project window frame. */
export function Layered({ children, round = false }: { children: ReactNode; round?: boolean }) {
  const r = round ? "rounded-lg" : "";
  return (
    <div className="relative h-full">
      <div aria-hidden className={`layer-y absolute inset-0 border-2 border-ink bg-yellow ${r}`} />
      <div aria-hidden className={`layer-g absolute inset-0 border-2 border-ink bg-green ${r}`} />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

/** "Name." with the green-deep full stop. */
export const Dot = () => <span className="text-green-deep">.</span>;
