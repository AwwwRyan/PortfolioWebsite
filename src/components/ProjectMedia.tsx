import Image from "next/image";
import { projects, copy, type Project } from "@/src/content";

/** First media item in a fixed 16:10 frame, or the placeholder (CLAUDE.md §2). `term` = inside the dark terminal. */
export function ProjectMedia({
  project,
  term = false,
  sizes,
  frameClass = "",
  framed = false,
}: {
  project: Project;
  term?: boolean;
  sizes: string;
  frameClass?: string; // radius per the concentric rule of the parent
  framed?: boolean; // project-page hero: surface frame 16, 8px padding, media 8
}) {
  const m = project.media?.[0];
  const fig = String(projects.indexOf(project) + 1).padStart(2, "0");
  const caption = `FIG. ${fig} — ${m ? m.caption : copy.placeholderCaption}`;
  const box = (
    <div
      className={`relative flex aspect-[16/10] items-center justify-center overflow-hidden ${frameClass} ${
        term ? "bg-term-hl" : framed ? "bg-paper" : "bg-surface"
      }`}
    >
        {m ? (
          <Image src={m.src} alt={m.alt} fill sizes={sizes} className="object-cover" />
        ) : (
          <span
            className={`font-display px-6 text-center text-[28px] font-semibold tracking-[-0.02em] ${
              term ? "text-term-muted" : "text-muted"
            }`}
          >
            {project.title}
          </span>
        )}
    </div>
  );
  return (
    <figure className="m-0">
      {framed ? <div className="rounded-lg border border-rule bg-surface p-2">{box}</div> : box}
      <figcaption className={`label mt-3 ${term ? "text-term-muted" : m ? "text-muted" : "text-warn"}`}>
        {caption}
      </figcaption>
    </figure>
  );
}
