import Image from "next/image";
import { copy, type Project } from "@/src/content";
import { Layered, tilt } from "./ui";

const shotTilt = [-0.5, 0.7, -0.6];
const pad = (n: number) => String(n).padStart(2, "0");

/** Browser-style window with 1–3 screenshots (tall one left, two stacked right), or hatched placeholders. */
export function ScreenFrame({ project }: { project: Project }) {
  const media = project.media?.slice(0, 3) ?? [];
  const count = media.length || 3;
  const shots = Array.from({ length: count }, (_, i) => media[i]);
  const grid =
    count === 1 ? "" : count === 2 ? "md:grid-cols-2" : "md:grid-cols-[1.45fr_1fr] md:grid-rows-2";

  return (
    <figure className="m-0">
      <Layered>
        <div className="border-2 border-ink bg-white">
          <div className="flex items-center gap-3 border-b-2 border-ink px-3 py-2">
            <span aria-hidden className="flex gap-1.5">
              <span className="size-3 border-2 border-ink bg-yellow" />
              <span className="size-3 border-2 border-ink bg-coral" />
              <span className="size-3 border-2 border-ink bg-white" />
            </span>
            <span className="min-w-0 flex-1 truncate border-2 border-ink px-2 py-0.5 font-mono text-[12px]">{project.slug}</span>
          </div>
          <div className={`grid gap-5 bg-paper p-4 md:p-6 ${grid}`}>
            {shots.map((m, i) => (
              <div
                key={i}
                className={`card tilt relative overflow-hidden ${m ? "bg-white" : "hatch"} ${
                  count === 3 && i === 0 ? "aspect-[16/10] md:row-span-2 md:aspect-auto" : "aspect-[16/10]"
                }`}
                style={tilt(shotTilt[i])}
              >
                {m ? (
                  <Image src={m.src} alt={m.alt} fill sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
                ) : (
                  <span className="label absolute top-1/2 left-1/2 -translate-1/2 border-2 border-ink bg-white px-2 py-1 font-semibold whitespace-nowrap">
                    {copy.project.shot} {pad(i + 1)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </Layered>
      <figcaption className="label mt-8 flex md:mt-12 flex-wrap justify-between gap-2">
        <span className="font-semibold">
          FIG. {count > 1 ? `01–${pad(count)}` : "01"} — {copy.project.screens}
        </span>
        {!media.length && <span className="text-muted">{copy.project.comingSoon}</span>}
      </figcaption>
    </figure>
  );
}
